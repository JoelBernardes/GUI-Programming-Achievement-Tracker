// Lets the page ask the main process to load achievements and control mouse clicks.
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("achievementApi", {
    loadAchievements() {
        return ipcRenderer.invoke("load-achievements");
    },
    setIgnoreMouseEvents(ignore) {
        ipcRenderer.send("set-ignore-mouse-events", ignore);
    },
    loadOpacity() {
        return ipcRenderer.invoke("load-opacity");
    },
    saveOpacity(value) {
        ipcRenderer.send("save-opacity", value);
    },
});
