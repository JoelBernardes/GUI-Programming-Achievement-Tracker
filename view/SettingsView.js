// Draws the settings menu and reports gear, back, log out and opacity changes.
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

function opacitySlider() {
    return document.getElementById("settings-opacity-slider");
}

function opacityValue() {
    return document.getElementById("settings-opacity-value");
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

// Fires continuously while the slider is dragged, so cards update live.
export function onOpacityChange(handler) {
    opacitySlider().addEventListener("input", (event) => {
        event.stopPropagation();
        const value = Number(event.target.value);
        opacityValue().textContent = Math.round(value * 100) + "%";
        handler(value);
    });
}

// Fires once the slider is released, so the value is only saved on commit.
export function onOpacityCommit(handler) {
    opacitySlider().addEventListener("change", (event) => {
        event.stopPropagation();
        handler(Number(event.target.value));
    });
}
