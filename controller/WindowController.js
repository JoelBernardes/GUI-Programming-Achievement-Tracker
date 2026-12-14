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
let loginMode = false;
let loginHidden = false;
let previousForeground = null;
let cursorTimer = null;


export function registerIpc() {
    ipcMain.on("quit-app", () => app.quit());
    ipcMain.on("set-login-mode", (_event, on) => {
        loginMode = Boolean(on);
        if (loginMode) loginHidden = false;
    });
    const model = new Model(rootDir);

    ipcMain.on("set-ignore-mouse-events", (event, ignore) => {
        const win = BrowserWindow.fromWebContents(event.sender);
        if (win && !win.isDestroyed()) {
            win.setIgnoreMouseEvents(ignore, { forward: true });
        }
    });
    ipcMain.handle("set-typing-enabled", (event, enabled) => {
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
    ipcMain.handle("load-opacity", () => model.uOpacity);
    ipcMain.on("save-opacity", (_event, value) => model.setOpacity(value));
    ipcMain.on("quit-app", () => app.quit());

    ipcMain.handle("create-custom-achievement", (_event, payload) => {
        try {
            const { title, description = "" } = payload || {};
            return { achievement: model.createCustomAchievement(title, description).toJSON() };
        } catch (error) {
            return { error: error?.message || String(error) };
        }
    });
    ipcMain.handle("delete-achievement", (_event, payload) => {
        const { id, isCustom } = payload || {};
        if (id !== undefined && id !== null) {
            model.deleteAchievement(String(id), isCustom);
        }
        return { ok: true };
    });
    ipcMain.handle("complete-custom-achievement", (_event, payload) => {
        const updated = model.completeCustomAchievement(String(payload?.id ?? ""));
        return { achievement: updated ? updated.toJSON() : null };
    });
    ipcMain.handle("update-custom-achievement", (_event, payload) => {
        try {
            const { id, title, description = "" } = payload || {};
            return {
                achievement: model.updateCustomAchievement(String(id ?? ""), title, description).toJSON(),
            };
        } catch (error) {
            return { error: error?.message || String(error) };
        }
    });
    ipcMain.handle("get-achievement-scale", () => model.getAchievementScale());
    ipcMain.handle("set-achievement-scale", (_event, scale) => model.setAchievementScale(scale));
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
        frame: false,
        resizable: false,
        hasShadow: false,
        focusable: false,
        skipTaskbar: true,
        backgroundColor: "#00000000",
        webPreferences: {
            preload: path.join(rootDir, "preload.cjs"),
            contextIsolation: true,
        },
    });
    editorWindow.setAlwaysOnTop(true, "screen-saver");
    if (process.platform === "darwin") {
        editorWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
    }
    editorWindow.setIgnoreMouseEvents(true, { forward: true });
    editorWindow.loadFile(path.join(rootDir, "index.html"));
}

function enterEditMode() {
    previousForeground = getForegroundWindow();
    editorWindow.setFocusable(true);
    editorWindow.setIgnoreMouseEvents(false); // capture every click, like Steam
    editorWindow.setAlwaysOnTop(true, "screen-saver");
    grabForeground(editorWindow);
    releaseCursor();
    // Games re-clip constantly, so keep freeing the cursor while editing.
    cursorTimer = setInterval(() => {
        if (!editorWindow || editorWindow.isDestroyed()) return;
        releaseCursor();
        if (!editorWindow.isFocused()) grabForeground(editorWindow);
    }, 50);
}

function releaseOverlay() {
    clearInterval(cursorTimer);
    cursorTimer = null;
    editorWindow.setFocusable(false);
    editorWindow.setIgnoreMouseEvents(true);
    restoreForeground(previousForeground, editorWindow);
    previousForeground = null;
}

function exitEditMode() {
    releaseOverlay();
    editorWindow.setIgnoreMouseEvents(true, { forward: true });
}

export function toggleEditor() {
    if (!editorWindow || editorWindow.isDestroyed()) return;
    if (loginMode) {
        loginHidden = !loginHidden;
        if (loginHidden) releaseOverlay();
        else {
            editorWindow.setFocusable(true);
            editorWindow.setIgnoreMouseEvents(false);
            editorWindow.focus();
        }
        editorWindow.webContents.send("login-visibility", !loginHidden);
        return;
    }
    isEditMode = !isEditMode;
    if (isEditMode) enterEditMode();
    else exitEditMode();
    editorWindow.webContents.send("edit-mode-changed", isEditMode);
}