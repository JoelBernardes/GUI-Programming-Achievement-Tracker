// Creates the overlay window, and shows or hides it.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { app, BrowserWindow, ipcMain, screen } from "electron";
import { loadUncompletedAchievements } from "../model/SteamAchievements.js";
import { hasCredentials, login, logout } from "../model/SteamLogin.js";
import { Model } from "../model/model.ts";
import {
    getForegroundWindow,
    grabForeground,
    releaseCursor,
    restoreForeground,
} from "./CursorRelease.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

let editorWindow = null;
let isEditMode = false;
let model = null;
let previousForeground = null;
let cursorTimer = null;

function getModel() {
    if (!model) model = new Model(rootDir);
    return model;
}

export function registerIpc() {
    ipcMain.on("set-ignore-mouse-events", (event, ignore) => {
        const win = BrowserWindow.fromWebContents(event.sender);
        if (win && !win.isDestroyed()) {
            win.setIgnoreMouseEvents(ignore, { forward: true });
        }
    });
    ipcMain.on("set-typing-enabled", (event, enabled) => {
        const win = BrowserWindow.fromWebContents(event.sender);
        if (!win || win.isDestroyed()) return;
        const shouldFocus = Boolean(enabled);
        if (!shouldFocus && isEditMode) return; // stay focusable in edit mode
        win.setFocusable(shouldFocus);
        if (shouldFocus) win.focus();
    });
    ipcMain.on("set-window-focusable", (event, focusable) => {
        const win = BrowserWindow.fromWebContents(event.sender);
        if (win && !win.isDestroyed()) {
            const shouldFocus = Boolean(focusable);
            if (!shouldFocus && isEditMode) return; // stay focusable in edit mode
            win.setFocusable(shouldFocus);
            if (shouldFocus) win.focus();
        }
    });
    ipcMain.handle("load-achievements", () => loadUncompletedAchievements(rootDir));
    ipcMain.handle("has-credentials", () => hasCredentials());
    ipcMain.handle("login", (event, userCode, key) => login(userCode, key));
    ipcMain.handle("logout", () => logout());
    ipcMain.handle("load-opacity", () => getModel().uOpacity);
    ipcMain.on("save-opacity", (_event, value) => getModel().setOpacity(value));
    ipcMain.on("quit-app", () => app.quit());

    // TODO: re-add main's scale handlers here (see note below the code).

    ipcMain.handle("create-custom-achievement", (_event, payload) => {
        try {
            const achievement = getModel().createCustomAchievement(
                payload?.title,
                payload?.description
            );
            return { achievement: achievement.toJSON() };
        } catch (error) {
            return { error: error?.message || String(error) };
        }
    });
    ipcMain.handle("delete-achievement", (_event, payload) => {
        getModel().deleteAchievement(String(payload?.id), payload?.isCustom);
        return { ok: true };
    });
    ipcMain.handle("complete-custom-achievement", (_event, payload) => {
        const achievement = getModel().completeCustomAchievement(payload?.id);
        return { achievement: achievement ? achievement.toJSON() : null };
    });
    ipcMain.handle("update-custom-achievement", (_event, payload) => {
        try {
            const achievement = getModel().updateCustomAchievement(
                payload?.id,
                payload?.title,
                payload?.description
            );
            return { achievement: achievement.toJSON() };
        } catch (error) {
            return { error: error?.message || String(error) };
        }
    });
}

export function createOverlayWindow() {
    if (process.platform === "darwin") {
        app.dock?.hide(); // needed for visibleOnFullScreen to behave
    }
    const { workArea } = screen.getPrimaryDisplay();
    editorWindow = new BrowserWindow({
        x: workArea.x,
        y: workArea.y,
        width: workArea.width,
        height: workArea.height,
        transparent: true,