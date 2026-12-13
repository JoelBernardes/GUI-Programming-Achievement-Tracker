// Draws the settings menu and reports gear, back, and log out clicks.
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

function sizeSlider() {
    return document.getElementById("settings-size-slider");
}

function sizeValue() {
    return document.getElementById("settings-size-value");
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

export function setAchievementSizeValue(scale) {
    const numeric = Number(scale);
    sizeSlider().value = String(numeric);
    sizeValue().textContent = numeric.toFixed(2) + "x";
}

export function onAchievementSizeInput(handler) {
    sizeSlider().addEventListener("input", (event) => {
        handler(Number(event.target.value));
    });
}

export function onAchievementSizeChange(handler) {
    sizeSlider().addEventListener("change", (event) => {
        handler(Number(event.target.value));
    });
}
