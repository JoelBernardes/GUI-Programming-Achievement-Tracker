import fs from "node:fs";
import * as a from "./Achievement.js";

export const DEFAULT_OPACITY = 0.78;
export const MIN_OPACITY = 0.2;
export const MAX_OPACITY = 1;

export function markOpacity(value: unknown): number {
    const opacity = Number(value);
    if (!Number.isFinite(opacity)) {
        return DEFAULT_OPACITY;
    }
    return Math.min(MAX_OPACITY, Math.max(MIN_OPACITY, opacity));
}

export class Model {
    dataFile: string;

    uSteamKey: string;
    uSteamImportedGames: string[];
    uAchievements: a.Achievement[];
    uOpacity: number;

    selected: number | undefined;

    /**
     * Create a new model.
     * Will load data from the userdata.json, if it exists.
     */
    constructor(dataFile: string = "userdata.json") {
        this.dataFile = dataFile;
        try {
            const data = fs.readFileSync(this.dataFile, "utf8");
            const jsonData = JSON.parse(data);
            if (jsonData === null || typeof jsonData !== "object") {
                throw new Error("User data is not an object.");
            }
            this.uSteamKey = jsonData.uSteamKey ?? "";
            this.uSteamImportedGames = jsonData.uSteamImportedGames;
            this.uAchievements = jsonData.uAchievements;
            this.uOpacity = markOpacity(jsonData.uOpacity);
        } catch (e) {
            console.log("Could not find user data.");
            this.uSteamKey = "";
            this.uSteamImportedGames = [];
            this.uAchievements = [];
            this.uOpacity = DEFAULT_OPACITY;
        }
    }

    /**
     * Create a new custom achievement.
     */
    createCustomAchievement(): void {
        // TODO: this
    }

    /**
     * Delete the selected achievement.
     */
    deleteAchievement(): void {
        if (this.selected !== undefined) {
            this.uAchievements.splice(this.selected, 1);
            if (this.selected >= this.uAchievements.length) {
                this.selected = 0;
            }
        }
    }

    setOpacity(value: number): void {
        this.uOpacity = markOpacity(value);
        this.save();
    }

    // Move the saving feature to save everything at once here rather than saving achievements through a diff function
    save(): void {
        fs.writeFileSync(this.dataFile, JSON.stringify({
            uSteamKey: this.uSteamKey,
            uSteamImportedGames: this.uSteamImportedGames,
            uAchievements: this.uAchievements,
            uOpacity: this.uOpacity,
        }, null, 2));
    }
}
