// Chooses which achievements to show, handles dragging, and lets clicks pass through empty space.
import { Achievement } from "../model/Achievement.js";
import {
    addCard,
    cardUnderPointer,
    clearCards,
    hideMessage,
    moveCard,
    setCardDragging,
    setOverlayContentVisible,
    showMessage,
} from "../view/AchievementView.js";
import {
    bindSettingsButtons,
    setSettingsModeView,
    settingsButtonUnderPointer,
} from "../view/SettingsView.js";

const VISIBLE_COUNT = 5;

let drag = null;
let ignoringMouse = true;
let mode = "locked";
let hasMessage = true;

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
    if (mode === "locked") {
        setIgnoreMouseEvents(true);
        return;
    }
    if (drag) {
        moveCard(drag.item, event.clientX - drag.offsetX, event.clientY - drag.offsetY);
        return;
    }
    setIgnoreMouseEvents(!isInteractiveUnderPointer(event));
}

function onMouseUp(event) {
    if (!drag) return;
    setCardDragging(drag.item, false);
    drag = null;
    setIgnoreMouseEvents(mode === "locked" || !isInteractiveUnderPointer(event));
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
    bindSettingsButtons(
        () => {
            if (mode === "edit") setMode("settings");
        },
        () => {
            if (mode === "settings") setMode("edit");
        }
    );
    window.achievementApi.onEditModeChanged((isEditing) => {
        setMode(isEditing ? "edit" : "locked");
    });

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
