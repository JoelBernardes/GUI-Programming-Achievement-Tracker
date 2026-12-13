import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import * as a from "./Achievement.js";
import { SteamImporter } from "./steamapi";

export class Model {
    private static readonly USER_DATA_FILENAME = "userdata.json";
    static readonly MIN_ACHIEVEMENT_SCALE = 0.5;
    static readonly MAX_ACHIEVEMENT_SCALE = 2;
    static readonly DEFAULT_ACHIEVEMENT_SCALE = 1;

    static normalizeAchievementScale(value: unknown): number {
        if (typeof value !== "number" || !Number.isFinite(value)) {
            return Model.DEFAULT_ACHIEVEMENT_SCALE;
        }
        const clamped = Math.min(
            Model.MAX_ACHIEVEMENT_SCALE,
            Math.max(Model.MIN_ACHIEVEMENT_SCALE, value)
        );
        return Math.round(clamped * 100) / 100;
    }

    private static toAchievement(
        raw: Record<string, unknown>,
        fallbackIsCustom = false
    ): a.Achievement {
        return new a.Achievement(
            String(raw.id),
            String(raw.name ?? ""),
            String(raw.description ?? ""),
            typeof raw.currentProgress === "number" && Number.isFinite(raw.currentProgress)
                ? raw.currentProgress
                : 0,
            typeof raw.requiredProgress === "number" && Number.isFinite(raw.requiredProgress)
                ? raw.requiredProgress
                : null,
            Boolean(raw.isComplete),
            typeof raw.isCustom === "boolean" ? raw.isCustom : fallbackIsCustom
        );
    }

    private static normalizeTitle(title: unknown): string {
        const trimmed = typeof title === "string" ? title.trim() : "";
        if (!trimmed) {
            throw new Error("Achievement title is required.");
        }
        return trimmed;
    }

    uSteamKey: string;
    uSteamImportedGames: string[];
    uAchievements: a.Achievement[];
    deletedIds: string[];
    achievementScale: number;

    private steam: SteamImporter | undefined;

    selected: number | undefined;
    private readonly userDataPath: string;

    /**
     * Create a new model.
     * Will load data from userdata.json in rootDir, if it exists.
     */
    constructor(rootDir: string = process.cwd()) {
        this.userDataPath = path.join(rootDir, USER_DATA_FILENAME);
        let uSteamKey: string = "";
        this.uSteamImportedGames = [];
        this.uAchievements = [];
        this.deletedIds = [];
        this.achievementScale = Model.DEFAULT_ACHIEVEMENT_SCALE;
        this.selected = undefined;
        this.steam = undefined;

        try {
            const data = fs.readFileSync(this.userDataPath, "utf8");
            const jsonData = JSON.parse(data);
            uSteamKey = typeof jsonData.uSteamKey === "string" ? jsonData.uSteamKey : "";
            this.uSteamImportedGames = Array.isArray(jsonData.uSteamImportedGames)
                ? jsonData.uSteamImportedGames
                : [];

            const rawAchievements = Array.isArray(jsonData.achievements)
                ? jsonData.achievements
                : Array.isArray(jsonData.uAchievements)
                  ? jsonData.uAchievements
                  : [];

            this.uAchievements = rawAchievements.map((item: Record<string, unknown>) =>
                Model.toAchievement(item, false)
            );

            this.deletedIds = Array.isArray(jsonData.deletedIds)
                ? Array.from(new Set(jsonData.deletedIds.map((id: unknown) => String(id))))
                : [];
            this.achievementScale = Model.normalizeAchievementScale(jsonData.achievementScale);
        } catch (err) {
            if ((err as NodeJS.ErrnoException)?.code !== "ENOENT") {
                console.log("Could not find user data.");
            }
        }
    }

    async importSteamAchievements(gameID: number): Promise<void> {
        if (this.steam == undefined || !await this.steam.userProfileVisible()) {
            return;
        }
        let achievements: a.Achievement[] | undefined = await this.steam.importAchievements(gameID);
        if (achievements != undefined) {
            this.uAchievements.push(...achievements);
        }
    }

    /**
     * Create a new custom achievement and persist it to userdata.json.
     */
    createCustomAchievement(title: string, description: string = ""): a.Achievement {
        const trimmedTitle = Model.normalizeTitle(title);
        const trimmedDescription = typeof description === "string" ? description.trim() : "";

        const customAchievement = new a.Achievement(
            "custom-" + crypto.randomUUID(),
            trimmedTitle,
            trimmedDescription,
            0,
            null,
            false,
            true
        );

        this.uAchievements.push(customAchievement);
        this.save();
        return customAchievement;
    }

    /**
     * Delete the selected achievement, or delete an achievement by index or ID.
     * Non-custom (Steam) IDs are recorded in deletedIds so they remain deleted across refreshes.
     */
    deleteAchievement(
        target?: number | string,
        isCustomOverride?: boolean
    ): { deletedId: string; isCustom: boolean } | null {
        const isById = typeof target === "string";
        const index = isById
            ? this.uAchievements.findIndex((item) => String(item.id) === target)
            : typeof target === "number"
              ? target
              : this.selected;

        const hasValidIndex =
            index !== undefined && index >= 0 && index < this.uAchievements.length;
        if (!isById && !hasValidIndex) {
            return null;
        }

        const removed = hasValidIndex ? this.uAchievements.splice(index, 1)[0] : undefined;
        const deletedId = isById ? target : String(removed!.id);
        const resolvedIsCustom =
            typeof isCustomOverride === "boolean"
                ? isCustomOverride
                : Boolean(removed?.isCustom);

        if (!resolvedIsCustom && !this.deletedIds.includes(deletedId)) {
            this.deletedIds.push(deletedId);
        }

        this.syncSelectionAfterRemoval(hasValidIndex ? index : -1);
        this.save();
        return { deletedId, isCustom: resolvedIsCustom };
    }

    /**
     * Marks a custom achievement as complete in userdata.json.
     */
    completeCustomAchievement(id: string): a.Achievement | null {
        const targetId = String(id);
        const target = this.uAchievements.find(
            (item) => String(item.id) === targetId && Boolean(item.isCustom)
        );
        if (!target) {
            return null;
        }
        target.isComplete = true;
        this.save();
        return target;
    }

    /**
     * Updates an uncompleted custom achievement's title and description in userdata.json.
     */
    updateCustomAchievement(id: string, title: string, description: string = ""): a.Achievement {
        const targetId = String(id);
        const trimmedTitle = Model.normalizeTitle(title);
        const trimmedDescription = typeof description === "string" ? description.trim() : "";

        const target = this.uAchievements.find(
            (item) => String(item.id) === targetId && Boolean(item.isCustom)
        );
        if (!target) {
            throw new Error("Custom achievement not found.");
        }
        if (target.isComplete) {
            throw new Error("Completed custom achievements cannot be modified.");
        }

        target.name = trimmedTitle;
        target.description = trimmedDescription;
        this.save();
        return target;
    }

    /**
     * Merges freshly loaded Steam achievements with saved custom achievements,
     * filtering out deleted Steam IDs and persisting userdata.json.
     */
    mergeSteamAchievements(steamAchievements: Record<string, unknown>[] = []): a.Achievement[] {
        const deletedSet = new Set(this.deletedIds);
        const customAchievements = this.uAchievements
            .filter((item) => Boolean(item.isCustom))
            .map((item) => Model.toAchievement(item.toJSON(), true));

        const activeSteamAchievements = (steamAchievements || [])
            .filter((item) => !deletedSet.has(String(item.id)))
            .map((item) => Model.toAchievement({ ...item, isCustom: false }, false));

        this.uAchievements = [...customAchievements, ...activeSteamAchievements];
        this.save();
        return this.uAchievements;
    }

    /**
     * Get the persisted achievement card scale factor.
     */
    getAchievementScale(): number {
        return this.achievementScale;
    }

    /**
     * Set and persist the achievement card scale factor (clamped between 0.5 and 2).
     */
    setAchievementScale(scale: unknown): number {
        this.achievementScale = Model.normalizeAchievementScale(scale);
        this.save();
        return this.achievementScale;
    }

    /**
     * Save model data to userdata.json.
     */
    save(): {
        achievements: Record<string, unknown>[];
        deletedIds: string[];
        achievementScale: number;
    } {
        this.deletedIds = Array.from(new Set(this.deletedIds));
        this.achievementScale = Model.normalizeAchievementScale(this.achievementScale);
        const payload = {
            achievements: this.uAchievements.map((item) =>
                typeof item.toJSON === "function"
                    ? item.toJSON()
                    : (item as unknown as Record<string, unknown>)
            ),
            deletedIds: [...this.deletedIds],
            achievementScale: this.achievementScale,
        };
        fs.writeFileSync(this.userDataPath, JSON.stringify(payload, null, 2) + "\n", "utf8");
        return payload;
    }

    private syncSelectionAfterRemoval(removedIndex: number): void {
        if (this.uAchievements.length === 0) {
            this.selected = undefined;
            return;
        }
        if (this.selected === undefined) {
            return;
        }
        if (removedIndex >= 0 && this.selected > removedIndex) {
            this.selected -= 1;
        }
        if (this.selected >= this.uAchievements.length) {
            this.selected = this.uAchievements.length - 1;
        }
    }
}
