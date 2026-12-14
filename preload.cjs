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
    quit() {
        ipcRenderer.send("quit-app");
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
    loadOpacity() {
        return ipcRenderer.invoke("load-opacity");
    },
    saveOpacity(value) {
        ipcRenderer.send("save-opacity", value);
    },
    quitApp() {
        ipcRenderer.send("quit-app");
    },
    getAchievementScale() {
        return ipcRenderer.invoke("get-achievement-scale");
    },
    setAchievementScale(scale) {
        return ipcRenderer.invoke("set-achievement-scale", scale);
    },
    setIgnoreMouseEvents(ignore) {
        ipcRenderer.send("set-ignore-mouse-events", ignore);
    },
    setTypingEnabled(enabled) {
        return ipcRenderer.invoke("set-typing-enabled", enabled);
    },
    setWindowFocusable(focusable) {
        ipcRenderer.send("set-window-focusable", focusable);
    },
    getShortcut() {
        return ipcRenderer.invoke("get-shortcut");
    },
    pauseShortcut() {
        ipcRenderer.send("pause-shortcut");
    },
    setShortcut(accelerator) {
        return ipcRenderer.invoke("set-shortcut", accelerator);
    },
    setLoginMode(on) {
        ipcRenderer.send("set-login-mode", on);
    },
    onLoginVisibility(callback) {
        ipcRenderer.on("login-visibility", (_event, visible) => callback(visible));
    },
    onEditModeChanged(callback) {
        ipcRenderer.on("edit-mode-changed", (_event, isEditing) => callback(isEditing));
    }
});