import { app, globalShortcut } from "electron";
import { createOverlayWindow, registerIpc, toggleEditor } from "./controller/WindowController.js";

const TOGGLE_SHORTCUT = "CommandOrControl+A";

app.whenReady().then(() => {
    registerIpc();
    createOverlayWindow();
    const registered = globalShortcut.register(TOGGLE_SHORTCUT, toggleEditor);
    if (!registered) console.error("Could not register " + TOGGLE_SHORTCUT);
});
app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
});
app.on("will-quit", () => {
    globalShortcut.unregisterAll();
});
