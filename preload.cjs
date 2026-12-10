// Lets the page ask the main process to load achievements, log in or out, and control mouse clicks.
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("achievementApi", {
    loadAchievements() {
        return ipcRenderer.invoke("load-achievements");
    },
    hasCredentials() {
        return ipcRenderer.invoke("has-credentials");
    },
    login(userCode, key) {
        return ipcRenderer.invoke("login", userCode, key);
    },
    logout() {
        return ipcRenderer.invoke("logout");
    },
    setIgnoreMouseEvents(ignore) {
        ipcRenderer.send("set-ignore-mouse-events", ignore);
    },
    setTypingEnabled(enabled) {
        ipcRenderer.send("set-typing-enabled", enabled);
    },
});
