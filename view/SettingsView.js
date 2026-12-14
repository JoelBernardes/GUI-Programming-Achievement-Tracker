// Draws the settings menu and reports gear, back, log out, opacity and size changes.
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
function opacitySlider() {
    return document.getElementById("settings-opacity-slider");
}

function opacityValue() {
    return document.getElementById("settings-opacity-value");
}

function sizeSlider() {
    return document.getElementById("settings-size-slider");
}

function sizeValue() {
    return document.getElementById("settings-size-value");
}

function sliderToScale(sliderValue) {
    const numeric = Number(sliderValue);
    if (!Number.isFinite(numeric)) return 1;
    return Math.round(Math.pow(2, numeric) * 100) / 100;
}

function scaleToSlider(scale) {
    const numeric = Number(scale);
    if (!Number.isFinite(numeric) || numeric <= 0) return 0;
    return Math.min(1, Math.max(-1, Math.log2(numeric)));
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

export function setOpacityValue(value) {
    opacitySlider().value = String(value);
    opacityValue().textContent = Math.round(Number(value) * 100) + "%";
}

export function onOpacityChange(handler) {
    // Updates repeatedly so it can track a sliding input!
    opacitySlider().addEventListener("input", (event) => {
        event.stopPropagation();
        const value = Number(event.target.value);
        opacityValue().textContent = Math.round(value * 100) + "%";
        handler(value);
    });
}

export function onOpacityCommit(handler) {
    opacitySlider().addEventListener("change", (event) => {
        event.stopPropagation();
        handler(Number(event.target.value));
    });
}

export function setAchievementSizeValue(scale) {
    const numeric = Number(scale);
    sizeSlider().value = String(scaleToSlider(numeric));
    sizeValue().textContent = numeric.toFixed(2) + "x";
}

export function onAchievementSizeInput(handler) {
    sizeSlider().addEventListener("input", (event) => {
        handler(sliderToScale(event.target.value));
    });
}

export function onAchievementSizeChange(handler) {
    sizeSlider().addEventListener("change", (event) => {
        handler(sliderToScale(event.target.value));
    });
}