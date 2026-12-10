// Lets the page ask the main process to load achievements and control mouse clicks.
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("achievementApi", {
    loadAchievements() {
        return ipcRenderer.invoke("load-achievements");
    },
    createCustomAchievement(data) {
        return ipcRenderer.invoke("create-custom-achievement", data);
    },
    deleteAchievement(data) {
        return ipcRenderer.invoke("delete-achievement", data);
    },
    completeCustomAchievement(data) {
        return ipcRenderer.invoke("complete-custom-achievement", data);
    },
    updateCustomAchievement(data) {
        return ipcRenderer.invoke("update-custom-achievement", data);
    },
    setIgnoreMouseEvents(ignore) {
        ipcRenderer.send("set-ignore-mouse-events", ignore);
    },
    setWindowFocusable(focusable) {
        ipcRenderer.send("set-window-focusable", focusable);
    },
    onEditModeChanged(callback) {
        ipcRenderer.on("edit-mode-changed", (_event, isEditing) => callback(isEditing));
    },
});
