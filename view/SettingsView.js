// Controls visibility and click events for the gear and back-arrow buttons.
function gearButton() {
    return document.getElementById("settings-button");
}

function backButton() {
    return document.getElementById("back-button");
}

/**
 * Update overlay button visibility and edit-mode styling for the given mode.
 */
export function setSettingsModeView(mode) {
    document.body.classList.toggle("edit-mode", mode === "edit");
    gearButton().hidden = mode !== "edit";
    backButton().hidden = mode !== "settings";
}

/**
 * Attach click handlers to the gear and back-arrow buttons.
 */
export function bindSettingsButtons(onGearClick, onBackClick) {
    gearButton().addEventListener("click", onGearClick);
    backButton().addEventListener("click", onBackClick);
}

/**
 * Return the visible settings or back button under the pointer, if any.
 */
export function settingsButtonUnderPointer(event) {
    const target = document.elementFromPoint(event.clientX, event.clientY);
    return target ? target.closest("#settings-button, #back-button") : null;
}
