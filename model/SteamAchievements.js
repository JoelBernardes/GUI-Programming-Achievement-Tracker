// Loads uncompleted achievements from Steam using the key and ids in steamapi.ts.
import { steam, steamConfig} from "./steamapi.ts";

function safeError(error) {
    const message = error && error.message ? error.message : String(error);
    return message.replace(/[0-9A-Fa-f]{32}/g, "[key]");
}

export async function loadUncompletedAchievements() {
    try {
        const [userAchievements, schema] = await Promise.all([
            steam.getUserAchievements(steamConfig.userCode, steamConfig.gameCode),
            steam.getGameSchema(steamConfig.gameCode),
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
                isCustom: false,
            }));
        return { game: userAchievements.game, achievements };
    } catch (error) {
        return { error: safeError(error) };
    }
}
