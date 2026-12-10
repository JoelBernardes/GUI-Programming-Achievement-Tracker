// Checks, sets, and clears the Steam ID and API key that steamapi.ts uses.
import SteamAPI from "steamapi";
import {steamConfig} from "./steamapi.ts";

function isFilled(value) {
    return typeof value === "string" && value.trim() !== "" && value.trim() !== "insert here";
}

function safeError(error) {
    const message = error && error.message ? error.message : String(error);
    return message.replace(/[0-9A-Fa-f]{32}/g, "[key]");
}

export function hasCredentials() {
    return isFilled(steamConfig.userCode) && isFilled(steamConfig.key);
}

export async function login(userCode, key) {
    userCode = String(userCode || "").trim();
    key = String(key || "").trim();
    if (!isFilled(userCode) || !isFilled(key)) {
        return { error: "Enter both a Steam ID and an API key." };
    }
    try {
        const summary = await new SteamAPI(key).getUserSummary(userCode);
        steamConfig.userCode = userCode;
        steamConfig.key = key;
        if (typeof summary.gameID === "number") {
            steamConfig.gameCode = summary.gameID;
        }
        return { ok: true };
    } catch (error) {
        return { error: "Could not log in: " + safeError(error) };
    }
}

export function logout() {
    steamConfig.userCode = "";
    steamConfig.key = "";
}
