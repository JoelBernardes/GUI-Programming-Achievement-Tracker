// Checks, sets, and clears the Steam ID and API key that steamapi.ts uses.
import SteamAPI from "steamapi";
import {steamConfig} from "./steamapi.ts";

function isFilled(value) {
    return typeof value === "string" && value !== "" && value !== "insert here";
}

export function hasCredentials() {
    return isFilled(steamConfig.userCode) && isFilled(steamConfig.key);
}

export async function login(userCode, key) {
    if (!isFilled(userCode) || !isFilled(key)) {
        return { error: "Enter both a Steam ID and an API key." };
    }
    try {
        const summary = await new SteamAPI(key).getUserSummary(userCode);
        steamConfig.userCode = userCode;
        steamConfig.key = key;
        const gameCode = Number(summary.gameID);
        if (Number.isInteger(gameCode) && gameCode > 0) {
            steamConfig.gameCode = gameCode;
        }
        return { ok: true };
    } catch (error) {
        return { error: "Could not log in: " + error.message };
    }
}

export function logout() {
    steamConfig.userCode = "";
    steamConfig.key = "";
}
