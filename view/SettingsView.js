// Draws the settings menu and edit toolbar state.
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
