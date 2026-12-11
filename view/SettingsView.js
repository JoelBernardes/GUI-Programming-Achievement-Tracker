// Draws the settings menu and reports gear, back, shortcut, and log out clicks.
function menu() {
    return document.getElementById("settings-menu");
}

function toolbar() {
    return document.getElementById("edit-toolbar");
}

function gear() {
    return document.getElementById("settings-gear");
}

function backButton() {
    return document.getElementById("settings-back");
}

function logoutButton() {
    return document.getElementById("settings-logout");
}

function shortcutButton() {
    return document.getElementById("settings-shortcut");
}

function shortcutError() {
    return document.getElementById("settings-shortcut-error");
}

export function showShortcut(accelerator) {
    shortcutButton().textContent = "Shortcut: " + accelerator.replace("CommandOrControl", "Ctrl");
}

export function showShortcutPrompt() {
    shortcutButton().textContent = "Press a key... (Esc to cancel)";
}

export function showShortcutError(text) {
    shortcutError().textContent = text;
    shortcutError().hidden = false;
}

export function hideShortcutError() {
    shortcutError().hidden = true;
}

export function onShortcutClick(handler) {
    shortcutButton().addEventListener("click", (event) => {
        event.stopPropagation();
        handler();
    });
}
export function setEditModeView(isEditMode) {
    document.body.classList.toggle("edit-mode", isEditMode);
    toolbar().hidden = !isEditMode;
}

export function showSettings() {
    menu().hidden = false;
}

export function hideSettings() {
    menu().hidden = true;
}

export function onGearClick(handler) {
    gear().addEventListener("click", (event) => {
        event.stopPropagation();
        handler();
    });
}

export function onBackClick(handler) {
    backButton().addEventListener("click", (event) => {
        event.stopPropagation();
        handler();
    });
}

export function onLogoutClick(handler) {
    logoutButton().addEventListener("click", (event) => {
        event.stopPropagation();
        handler();
    });
}
