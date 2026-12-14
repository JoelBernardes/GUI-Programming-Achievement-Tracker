// Reads and writes achievement persistence data (custom vs Steam flag and deleted IDs) in userdata.json.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const USER_DATA_FILENAME = "userdata.json";

/**
 * Reads userdata.json as-is, so fields owned elsewhere (such as the model's opacity)
 * can be written back untouched.
 */
function readRawUserData(filePath) {
    try {
        const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
        return parsed !== null && typeof parsed === "object" ? parsed : {};
    } catch {
        return {};
    }
}

function getUserDataPath(rootDir) {
    return path.join(rootDir, USER_DATA_FILENAME);
}

function normalizeAchievement(raw, fallbackIsCustom = false) {
    return {
        id: String(raw.id),
        name: String(raw.name ?? ""),
        description: String(raw.description ?? ""),
        currentProgress: Number.isFinite(raw.currentProgress) ? raw.currentProgress : 0,
        requiredProgress: raw.requiredProgress ?? null,
        isComplete: Boolean(raw.isComplete),
        isCustom: typeof raw.isCustom === "boolean" ? raw.isCustom : fallbackIsCustom,
    };
}

/**
 * Loads persisted achievement records and deleted Steam IDs from userdata.json.
 */
export function loadUserData(rootDir) {
    const filePath = getUserDataPath(rootDir);
    try {
        const raw = fs.readFileSync(filePath, "utf8");
        const parsed = JSON.parse(raw);
        const achievements = Array.isArray(parsed.achievements)
            ? parsed.achievements.map((item) => normalizeAchievement(item, false))
            : [];
        const deletedIds = Array.isArray(parsed.deletedIds)
            ? Array.from(new Set(parsed.deletedIds.map((id) => String(id))))
            : [];
        return { achievements, deletedIds };
    } catch {
        return { achievements: [], deletedIds: [] };
    }
}

/**
 * Persists achievement records and deleted Steam IDs to userdata.json.
 */
export function saveUserData(rootDir, data) {
    const filePath = getUserDataPath(rootDir);
    const payload = {
        ...readRawUserData(filePath),
        achievements: Array.isArray(data.achievements)
            ? data.achievements.map((item) => normalizeAchievement(item, false))
            : [],
        deletedIds: Array.isArray(data.deletedIds)
            ? Array.from(new Set(data.deletedIds.map((id) => String(id))))
            : [],
    };
    fs.writeFileSync(filePath, JSON.stringify(payload, null, 2) + "\n", "utf8");
    return payload;
}

/**
 * Merges freshly loaded Steam achievements (isCustom: false) with saved custom achievements (isCustom: true),
 * filtering out previously deleted Steam achievement IDs and updating userdata.json.
 */
export function mergeSteamAndCustomAchievements(rootDir, steamAchievements) {
    const userData = loadUserData(rootDir);
    const deletedSet = new Set(userData.deletedIds);

    const customAchievements = userData.achievements
        .filter((item) => item.isCustom === true)
        .map((item) => normalizeAchievement(item, true));

    const activeSteamAchievements = (steamAchievements || [])
        .filter((item) => !deletedSet.has(String(item.id)))
        .map((item) => normalizeAchievement({ ...item, isCustom: false }, false));

    const merged = [...customAchievements, ...activeSteamAchievements];
    saveUserData(rootDir, {
        achievements: merged,
        deletedIds: userData.deletedIds,
    });
    return merged;
}

/**
 * Creates a new custom achievement (isCustom: true) and persists it to userdata.json.
 */
export function addCustomAchievement(rootDir, { title, description = "" }) {
    const trimmedTitle = typeof title === "string" ? title.trim() : "";
    if (!trimmedTitle) {
        throw new Error("Achievement title is required.");
    }
    const trimmedDescription = typeof description === "string" ? description.trim() : "";

    const userData = loadUserData(rootDir);
    const customAchievement = normalizeAchievement(
        {
            id: "custom-" + crypto.randomUUID(),
            name: trimmedTitle,
            description: trimmedDescription,
            currentProgress: 0,
            requiredProgress: null,
            isComplete: false,
            isCustom: true,
        },
        true
    );

    userData.achievements.push(customAchievement);
    saveUserData(rootDir, userData);
    return customAchievement;
}

/**
 * Deletes an achievement from userdata.json. Non-custom (Steam) IDs are recorded in deletedIds
 * so they remain deleted across future Steam refreshes.
 */
export function deleteStoredAchievement(rootDir, { id, isCustom }) {
    const targetId = String(id);
    const userData = loadUserData(rootDir);

    const existing = userData.achievements.find((item) => item.id === targetId);
    const resolvedIsCustom =
        typeof isCustom === "boolean" ? isCustom : Boolean(existing?.isCustom);

    userData.achievements = userData.achievements.filter((item) => item.id !== targetId);

    if (!resolvedIsCustom && !userData.deletedIds.includes(targetId)) {
        userData.deletedIds.push(targetId);
    }

    saveUserData(rootDir, userData);
    return { deletedId: targetId, isCustom: resolvedIsCustom };
}

/**
 * Marks a custom achievement as complete in userdata.json.
 */
export function completeCustomAchievement(rootDir, { id }) {
    const targetId = String(id);
    const userData = loadUserData(rootDir);
    let updated = null;

    userData.achievements = userData.achievements.map((item) => {
        if (item.id === targetId && item.isCustom) {
            updated = { ...item, isComplete: true };
            return updated;
        }
        return item;
    });

    if (updated) {
        saveUserData(rootDir, userData);
    }
    return updated;
}

/**
 * Updates an uncompleted custom achievement's title and description in userdata.json.
 */
export function updateCustomAchievement(rootDir, { id, title, description = "" }) {
    const targetId = String(id);
    const trimmedTitle = typeof title === "string" ? title.trim() : "";
    if (!trimmedTitle) {
        throw new Error("Achievement title is required.");
    }
    const trimmedDescription = typeof description === "string" ? description.trim() : "";

    const userData = loadUserData(rootDir);
    const target = userData.achievements.find((item) => item.id === targetId && item.isCustom);
    if (!target) {
        throw new Error("Custom achievement not found.");
    }
    if (target.isComplete) {
        throw new Error("Completed custom achievements cannot be modified.");
    }

    target.name = trimmedTitle;
    target.description = trimmedDescription;
    saveUserData(rootDir, userData);
    return target;
}
