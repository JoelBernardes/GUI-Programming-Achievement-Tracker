// Draws the settings menu and reports gear and back clicks.
function menu() {
    return document.getElementById("settings-menu");
}

function gear() {
    return document.getElementById("settings-gear");
}

function backButton() {
    return document.getElementById("settings-back");
}

function opacitySlider() {
    return document.getElementById("settings-opacity-slider");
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

export function onOpacityChange(handler) {
    // Have this go repeatedly so users can drag rather than clikc
    opacitySlider().addEventListener("input", (event) => {
        event.stopPropagation();
        handler(Number(event.target.value));
    });
}

export function onOpacityCommit(handler) {
    opacitySlider().addEventListener("change", (event) => {
        event.stopPropagation();
        handler(Number(event.target.value));
    });
}

export function setOpacityValue(value) {
    opacitySlider().value = String(value);
}
