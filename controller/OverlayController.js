// Chooses which achievements to show, handles dragging and the settings menu, and lets clicks pass through empty space.
import { Achievement } from "../model/Achievement.js";
import {
    addCard,
    clearCards,
    hideMessage,
    moveCard,
    setCardDragging,
    setOverlayContentVisible,
    showMessage,
} from "../view/AchievementView.js";
import {
    isOverInteractable
} from "../view/PointerHit.js";
import {
    hideSettings,
    onBackClick,
    onGearClick,
    showSettings,
} from "../view/SettingsView.js";

const VISIBLE_COUNT = 5;

let drag = null;
let ignoringMouse = true;
let settingsOpen = false;
let lastPointer = null;

function pickRandom(list, count) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const swap = copy[i];
        copy[i] = copy[j];
        copy[j] = swap;
    }
    return copy.slice(0, count);
}

function setIgnoreMouseEvents(ignore) {
    if (ignore === ignoringMouse) return;
    ignoringMouse = ignore;
    window.achievementApi.setIgnoreMouseEvents(ignore);
}

function isInteractiveUnderPointer(event) {
    return Boolean(cardUnderPointer(event) || settingsButtonUnderPointer(event));
}

function setMode(nextMode) {
    mode = nextMode;
    if (drag && mode !== "edit") {
        setCardDragging(drag.item, false);
        drag = null;
    }
    setSettingsModeView(mode);
    setOverlayContentVisible(mode !== "settings", mode !== "settings" && hasMessage);
    if (mode !== "edit") {
        setIgnoreMouseEvents(true);
    }
}

function beginDrag(item, event) {
    if (mode !== "edit") return;
    const rect = item.getBoundingClientRect();
    drag = {
        item,
        offsetX: event.clientX - rect.left,
        offsetY: event.clientY - rect.top,
    };
    setCardDragging(item, true);
    setIgnoreMouseEvents(false);
    event.preventDefault();
}

function onMouseMove(event) {
    lastPointer = { clientX: event.clientX, clientY: event.clientY };
    if (settingsOpen) {
        setIgnoreMouseEvents(false);
        return;
    }
    if (drag) {
        moveCard(drag.item, event.clientX - drag.offsetX, event.clientY - drag.offsetY);
        return;
    }
    setIgnoreMouseEvents(!isOverInteractable(event));
}

function onMouseUp(event) {
    if (!drag) return;
    setCardDragging(drag.item, false);
    drag = null;
    setIgnoreMouseEvents(!isOverInteractable(event));
}

function openSettings() {
    settingsOpen = true;
    showSettings();
    setIgnoreMouseEvents(false);
}

function closeSettings() {
    settingsOpen = false;
    hideSettings();
    setIgnoreMouseEvents(!lastPointer || !isOverInteractable(lastPointer));
}

function showAchievements(achievements) {
    achievements.forEach((achievement) => achievement.getProgressPercentage());
    const uncompleted = achievements.filter((achievement) => !achievement.checkCompletion());
    clearCards();
    pickRandom(uncompleted, VISIBLE_COUNT).forEach((achievement, index) => {
        addCard(achievement, index, beginDrag);
    });
    if (uncompleted.length === 0) {
        showMessage("All achievements completed!");
        hasMessage = true;
    } else {
        hideMessage();
        hasMessage = false;
    }
    setOverlayContentVisible(mode !== "settings", mode !== "settings" && hasMessage);
}

export async function startOverlay() {
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    onGearClick(openSettings);
    onBackClick(closeSettings);

    const payload = await window.achievementApi.loadAchievements();
    if (payload.error) {
        showMessage(payload.error);
        hasMessage = true;
        setOverlayContentVisible(mode !== "settings", mode !== "settings");
        return;
    }
    showAchievements(payload.achievements.map((achievement) =>
        new Achievement(
            achievement.id,
            achievement.name,
            achievement.description,
            achievement.currentProgress,
            achievement.requiredProgress,
            achievement.isComplete
        )
    ));
}

startOverlay();
