import { app, globalShortcut, ipcMain } from "electron";
import { createOverlayWindow, registerIpc, toggleEditor } from "./controller/WindowController.js";

let toggleShortcut = "CommandOrControl+A";

function setToggleShortcut(accelerator = toggleShortcut) {
    globalShortcut.unregister(toggleShortcut);
    try {
        if (globalShortcut.register(accelerator, toggleEditor)) {
            toggleShortcut = accelerator;
            return { shortcut: toggleShortcut };
        }
    } catch (error) {
        // Electron throws for key names it does not recognize.
    }
    globalShortcut.register(toggleShortcut, toggleEditor);
    return { shortcut: toggleShortcut, error: "That shortcut can't be used. It may be taken by another app." };
}

app.whenReady().then(() => {
    registerIpc();
    createOverlayWindow();
    const registered = globalShortcut.register(toggleShortcut, toggleEditor);
    if (!registered) console.error("Could not register " + toggleShortcut);
    ipcMain.handle("get-shortcut", () => toggleShortcut);
    ipcMain.on("pause-shortcut", () => globalShortcut.unregister(toggleShortcut));
    ipcMain.handle("set-shortcut", (event, accelerator) => setToggleShortcut(accelerator || undefined));
});
app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
});
app.on("will-quit", () => {
    globalShortcut.unregisterAll();
});
