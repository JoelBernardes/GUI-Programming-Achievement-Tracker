// Creates the overlay window, and shows or hides it.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BrowserWindow, ipcMain, screen } from "electron";
import { loadUncompletedAchievements } from "../model/SteamAchievements.js";
import { Model } from "../model/model.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

let editorWindow = null;
let model = null;

function getModel() {
    if (!model) model = new Model(path.join(rootDir, "userdata.json"));
    return model;
}

export function registerIpc() {
    ipcMain.on("set-ignore-mouse-events", (event, ignore) => {
        const win = BrowserWindow.fromWebContents(event.sender);
        if (win && !win.isDestroyed()) {
            win.setIgnoreMouseEvents(ignore, { forward: true });
        }
    });
    ipcMain.handle("load-achievements", () => loadUncompletedAchievements(rootDir));
    ipcMain.handle("load-opacity", () => getModel().uOpacity);
    ipcMain.on("save-opacity", (event, value) => getModel().setOpacity(value));
}

export function createOverlayWindow() {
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
    editorWindow.setIgnoreMouseEvents(true, { forward: true });
    editorWindow.loadFile(path.join(rootDir, "index.html"));
}

export function toggleEditor() {
    if (!editorWindow || editorWindow.isDestroyed()) return;
    if (editorWindow.isVisible()) {
        editorWindow.hide();
        return;
    }
    editorWindow.show();
    editorWindow.setAlwaysOnTop(true, "screen-saver");
}
