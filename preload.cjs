// Lets the page ask the main process to load achievements and control mouse clicks.
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("achievementApi", {
    loadAchievements() {
        return ipcRenderer.invoke("load-achievements");
    },
    setIgnoreMouseEvents(ignore) {
        ipcRenderer.send("set-ignore-mouse-events", ignore);
    },
    onEditModeChanged(callback) {
        ipcRenderer.on("edit-mode-changed", (_event, isEditing) => callback(isEditing));
    },
});
