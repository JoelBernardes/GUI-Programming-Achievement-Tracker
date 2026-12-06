// Loads uncompleted achievements from Steam using the key and ids in steamapi.ts.
import SteamAPI from "steamapi";
import fs from "node:fs";
import path from "node:path";

function readSteamConfig(rootDir) {
    const source = fs.readFileSync(path.join(rootDir, "model", "steamapi.ts"), "utf8");
    const key = source.match(/new SteamAPI\('([^']*)'\)/)?.[1];
    const id = source.match(/const joel: string = '([^']*)'/)?.[1];
    const appId = Number(source.match(/const peak: number = (\d+)/)?.[1]);
    if (!key || key === "insert here" || !id || !appId) {
        throw new Error("steamapi.ts is missing an API key, Steam ID, or app id");
    }
    return { key, id, appId };
}

function safeError(error) {
    const message = error && error.message ? error.message : String(error);
    return message.replace(/[0-9A-Fa-f]{32}/g, "[key]");
}

export async function loadUncompletedAchievements(rootDir) {
    try {
        const { key, id, appId } = readSteamConfig(rootDir);
        const steam = new SteamAPI(key);
        const [userAchievements, schema] = await Promise.all([
            steam.getUserAchievements(id, appId),
            steam.getGameSchema(appId),
        ]);
        const locked = new Set(
            userAchievements.achievements.filter((a) => !a.unlocked).map((a) => a.name)
        );
        const achievements = (schema.availableGameStats.achievements || [])
            .filter((a) => locked.has(a.name))
            .map((a) => ({
                id: a.name,
                name: a.displayName || a.name,
                description: a.description || "",
                currentProgress: 0,
                requiredProgress: null,
                isComplete: false,
            }));
        return { game: userAchievements.game, achievements };
    } catch (error) {
        return { error: safeError(error) };
    }
}
