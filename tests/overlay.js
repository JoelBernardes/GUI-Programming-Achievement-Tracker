// These cases run inside the hidden overlay window. Wait for observable UI
// changes so tests also cover asynchronous IPC.
const $ = selector => document.querySelector(selector);
const cards = () => [...document.querySelectorAll(".achievement")];
const cardFor = name => cards().find(card => card.querySelector(".achievement-name").textContent === name);
const visible = element => element?.checkVisibility({ opacityProperty: true, visibilityProperty: true });

function check(condition, message) {
    if (!condition) throw new Error(message);
}

async function until(condition, message) {
    const deadline = performance.now() + 3000;
    while (!condition()) {
        check(performance.now() < deadline, message);
        await new Promise(resolve => setTimeout(resolve, 20));
    }
}

function center(element) {
    const { x, y, width, height } = element.getBoundingClientRect();
    return { clientX: Math.round(x + width / 2), clientY: Math.round(y + height / 2) };
}

function mouse(type, point) {
    const target = document.elementFromPoint(point.clientX, point.clientY);
    target.dispatchEvent(new MouseEvent(type, { ...point, bubbles: true, cancelable: true }));
}

function click(element) {
    const point = center(element);
    check(element.contains(document.elementFromPoint(point.clientX, point.clientY)), "Control is covered");
    for (const type of ["mousedown", "mouseup", "click"]) mouse(type, point);
}

export async function waitForLogin() {
    await until(() => visible($("#login-screen")), "Login did not appear");
}

export async function login() {
    $("#login-steam-id").value = "76561198000000000";
    $("#login-api-key").value = "test-key";
    click($("#login-submit"));
    await until(() => !visible($("#login-screen")) && (cards().length ||
        $("#empty-message").textContent === "All achievements completed!"), "Steam login or import failed");
    check(!visible($("#edit-toolbar")), "The editor opened before the shortcut event");
}

export async function checkEditor(open) {
    await until(() => visible($("#edit-toolbar")) === open, open ? "Editor did not open" : "Editor stayed open");
    check(visible(cards()[0]), "Tracked goals disappeared");
}

export function runCase(name) {
    return cases.find(item => item.name === name).run();
}

// Unless a case starts on the login screen or game scene, open the editor first.
export const cases = [
    {
        name: "F1: an open event shows the editor over the cards",
        run() {
            check(visible($("#settings-gear")) && visible($("#add-achievement-button")), "Editor controls missing");
        },
    },
    {
        name: "F2: a close event hides the editor and keeps cards visible",
        closeEditor: true,
        run() {
            check(visible($("#edit-toolbar")), "Editor must be open before closing");
        },
    },
    {
        name: "F3 (inline): each card shows its own description without a details screen",
        run() {
            for (const [name, expected] of [["Summit", "Reach the top."], ["River crossing", "Cross the river."]]) {
                const description = cardFor(name).querySelector(".achievement-description");
                check(visible(description) && description.textContent === expected, "Wrong description for " + name);
            }
        },
    },
    {
        name: "F4 (inline): after reading a card the player can use the editor without going Back",
        run() {
            const card = cardFor("Summit");
            check(visible(card.querySelector(".achievement-description")), "Description is not visible");
            click(card);
            click($("#settings-gear"));
            check(visible($("#settings-panel")), "Card interaction blocked the editor");
        },
    },
    {
        name: "F5: the gear opens settings above the editor",
        run() {
            click($("#settings-gear"));
            const panel = $("#settings-panel");
            const point = center(panel);
            check(visible(panel) && panel.contains(document.elementFromPoint(point.clientX, point.clientY)),
                "Settings did not open over the editor");
        },
    },
    {
        name: "F6: Done closes settings and returns to the editor",
        run() {
            click($("#settings-gear"));
            click($("#settings-back"));
            check(!visible($("#settings-menu")) && visible($("#edit-toolbar")) && visible(cardFor("Summit")),
                "Did not return to the editor");
        },
    },
    {
        name: "F7: capture a replacement shortcut and stay in settings",
        async run() {
            click($("#settings-gear"));
            click($("#settings-shortcut"));
            window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", code: "KeyK" }));
            check(visible($("#settings-shortcut-error")), "Invalid shortcut should show an error");
            window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", code: "KeyK", ctrlKey: true }));
            await until(() => $("#settings-shortcut").textContent.includes("Ctrl+K"), "Shortcut did not update");
            check(visible($("#settings-menu")), "Settings closed during remapping");
            check(!visible($("#settings-shortcut-error")), "Corrected shortcut still shows an error");
        },
    },
    {
        name: "F7: reject an unmodified letter and let Escape restore the old shortcut",
        async run() {
            click($("#settings-gear"));
            const shortcut = $("#settings-shortcut");
            const original = shortcut.textContent;
            click(shortcut);
            window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", code: "KeyK" }));
            check(visible($("#settings-shortcut-error")), "Unsupported binding had no feedback");
            window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape" }));
            await until(() => shortcut.textContent === original, "Cancel changed the shortcut");
            check(visible($("#settings-menu")) && !visible($("#settings-shortcut-error")), "Capture did not reset");
        },
    },
    {
        name: "F12: the add button opens the new achievement form",
        run() {
            check(!visible($("#create-achievement-modal")), "Form was already open");
            click($("#add-achievement-button"));
            check(visible($("#create-achievement-modal")) && visible($("#custom-title-input")),
                "New achievement form did not appear");
        },
    },
    {
        name: "F12: cancel a new achievement without leaving a blank card",
        run() {
            click($("#add-achievement-button"));
            check(visible($("#create-achievement-modal")), "Form did not open");
            click($("#cancel-custom-achievement"));
            check(!visible($("#create-achievement-modal")) && visible($("#edit-toolbar")), "Editor did not return");
            check(cards().length === 2 && visible(cardFor("Summit")) && visible(cardFor("River crossing")),
                "Cancelling changed the cards");
        },
    },
    {
        name: "F13: automatically imported achievements appear on the overlay",
        start: "game",
        run() {
            check(visible(cardFor("Summit")) && visible(cardFor("River crossing")), "Imported cards missing");
        },
    },
    {
        name: "F13: when all achievements are unlocked the completion message replaces Loading",
        start: "game",
        allUnlocked: true,
        run() {
            const message = $("#empty-message");
            check(cards().length === 0 && visible(message) && message.textContent === "All achievements completed!",
                "The all-complete state should contain a message and no cards");
        },
    },
    {
        name: "F17: dropping on trash removes only the dragged card",
        run() {
            const target = center($("#trash-button"));
            mouse("mousedown", center(cardFor("Summit")));
            mouse("mousemove", target);
            mouse("mouseup", target);
            check(!cardFor("Summit") && visible(cardFor("River crossing")), "Wrong card removed");
            check(visible($("#edit-toolbar")), "Editor unavailable after deletion");
        },
    },
    {
        name: "F17: releasing a card away from trash keeps both cards",
        run() {
            const outside = { clientX: 600, clientY: 360 };
            mouse("mousedown", center(cardFor("Summit")));
            mouse("mousemove", outside);
            mouse("mouseup", outside);
            check(visible(cardFor("Summit")) && visible(cardFor("River crossing")), "Unexpected deletion");
        },
    },
    {
        name: "F21: login replaces the login screen with the game overlay",
        start: "game",
        run() {
            check(!visible($("#login-screen")) && !visible($("#empty-message")) && visible(cards()[0]),
                "Login did not transition to the overlay");
        },
    },
    {
        name: "F21: a missing API key keeps login available and the user can retry",
        start: "login",
        async run() {
            $("#login-steam-id").value = "76561198000000000";
            $("#login-api-key").value = "";
            click($("#login-submit"));
            await until(() => visible($("#login-error")) && !$("#login-submit").disabled, "Login did not recover");
            check($("#login-error").textContent.includes("API key") && cards().length === 0, "Missing key was accepted");
            await login();
            check(visible(cardFor("Summit")), "Could not retry after validation failed");
        },
    },
    {
        name: "F22: log out and return to the login form",
        async run() {
            click($("#settings-gear"));
            click($("#settings-logout"));
            await until(() => visible($("#login-screen")), "Login screen did not return");
            check(!visible($("#settings-menu")) && cards().length === 0, "Previous account still visible");
            check(!await window.achievementApi.hasCredentials(), "Credentials were not cleared");
        },
    },
];
