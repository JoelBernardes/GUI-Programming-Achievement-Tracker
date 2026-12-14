// Draws the Steam login screen and reports what the user entered
function screen() {
    return document.getElementById("login-screen");
}

function form() {
    return document.getElementById("login-panel");
}

function steamIdInput() {
    return document.getElementById("login-steam-id");
}

function apiKeyInput() {
    return document.getElementById("login-api-key");
}

function errorText() {
    return document.getElementById("login-error");
}

function submitButton() {
    return document.getElementById("login-submit");
}

function quitButton() {
    return document.getElementById("login-quit");
}

export function showLogin() {
    apiKeyInput().value = "";
    hideLoginError();
    setLoginBusy(false);
    screen().hidden = false;
    steamIdInput().focus();
}

export function hideLogin() {
    screen().hidden = true;
}

export function setLoginScreenVisible(visible) {
    screen().hidden = !visible;
    if (!visible) return;
    if (!steamIdInput().value) steamIdInput().focus();
    else apiKeyInput().focus();
}

export function showLoginError(text) {
    errorText().textContent = text;
    errorText().hidden = false;
}

export function hideLoginError() {
    errorText().hidden = true;
}

export function setLoginBusy(busy) {
    submitButton().disabled = busy;
    submitButton().textContent = busy ? "Logging in..." : "Log in";
}

export function onLoginSubmit(handler) {
    form().addEventListener("submit", (event) => {
        event.preventDefault();
        handler(steamIdInput().value, apiKeyInput().value);
    });
}

export function onQuitClick(handler) {
    quitButton().addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        handler();
    });
}
