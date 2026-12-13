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
