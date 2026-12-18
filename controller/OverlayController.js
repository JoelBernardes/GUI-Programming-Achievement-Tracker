// Shows the login screen when Steam details are missing, chooses which achievements to show, handles dragging and the settings menu, and lets clicks pass through empty space.
import { Achievement } from "../model/Achievement.js";
import {
    addCard,
    clearCards,
    clearCustomCardHoverTabs,
    getNextAvailableSlot,
    getVisibleCardCount,
    hideMessage,
    moveCard,
    removeCard,
    setAchievementOpacity,
    setAchievementScale,
    setCardCompleted,
    setCardDragging,
    setOverlayContentVisible,
    showMessage,
    updateCardContent,
    updateCustomCardHoverTabs,

} from "../view/AchievementView.js";
import {
    getCustomAchievementFormValues,
    hideCreateModal,
    isPointerOverTrash,
    onAddClick,
    onCancelCustomClick,
    onSaveCustomClick,
    setAddButtonDisabled,
    setTrashHighlighted,
    showCreateModal,
    showFormError,
} from "../view/CustomAchievementView.js";
import { isOverCompleteTab, isOverInteractable } from "../view/PointerHit.js";
import {
    hideSettings,
    hideShortcutError,
    onShortcutClick,
    onAchievementSizeChange,
    onAchievementSizeInput,
    onBackClick,
    onGearClick,
    onLogoutClick,
    onOpacityChange,
    onOpacityCommit,
    setAchievementSizeValue,
    setEditModeView,
    setOpacityValue,
    showSettings,
    showShortcut,
    showShortcutError,
    showShortcutPrompt,
} from "../view/SettingsView.js";
import {
    hideLogin,
    onLoginSubmit,
    setLoginScreenVisible,
    onQuitClick,
    setLoginBusy,
    showLogin,
    showLoginError,
} from "../view/LoginView.js";

const VISIBLE_COUNT = 5;

let drag = null;
let ignoringMouse = true;
let isEditMode = false;
let settingsOpen = false;
let capturingShortcut = false;
let loginOpen = false;
let loginHidden = false;
let createModalOpen = false;
let editingTarget = null;
let hasMessage = false;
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

function toAchievementModel(data) {
    return new Achievement(
        data.id,
        data.name,
        data.description,
        data.currentProgress,
        data.requiredProgress,
        data.isComplete,
        Boolean(data.isCustom)
    );
}

function setIgnoreMouseEvents(ignore, force = false) {
    if (!force && ignore === ignoringMouse) return;
    ignoringMouse = ignore;
    window.achievementApi.setIgnoreMouseEvents(ignore);
}

function updateMousePassThrough(point) {
    if ((loginOpen && !loginHidden) || settingsOpen || createModalOpen || drag) {
        setIgnoreMouseEvents(false, loginOpen && !loginHidden);
        return;
    }
    if (!point) {
        setIgnoreMouseEvents(!isEditMode);
        return;
    }
    if (!isEditMode) {
        setIgnoreMouseEvents(!isOverCompleteTab(point));
        return;
    }
    setIgnoreMouseEvents(false);
}

function refreshAddButton() {
    setAddButtonDisabled(getVisibleCardCount() >= VISIBLE_COUNT);
}

function syncOverlayVisibility() {
    setOverlayContentVisible(!createModalOpen, !settingsOpen && !createModalOpen && hasMessage);
}

function applyAchievementScale(scale) {
    setAchievementScale(scale);
    setAchievementSizeValue(scale);
}

function setEditMode(nextEditMode) {
    isEditMode = Boolean(nextEditMode);
    if (!isEditMode) {
        if (drag) {
            setCardDragging(drag.item, false);
            drag = null;
        }
        setTrashHighlighted(false);
        if (settingsOpen) {
            settingsOpen = false;
            hideSettings();
        }
        if (createModalOpen) {
            createModalOpen = false;
            hideCreateModal();
            window.achievementApi.setWindowFocusable(false);
        }
        syncOverlayVisibility();
    }
    setEditModeView(isEditMode);
    updateMousePassThrough(lastPointer);
    if (loginOpen && !loginHidden) {
        setIgnoreMouseEvents(false, true);
        window.achievementApi.setTypingEnabled(true);
    }
}

function beginDrag(item, achievement, event) {
    if (!isEditMode || settingsOpen || createModalOpen) return;
    const rect = item.getBoundingClientRect();
    drag = {
        item,
        achievement,
        offsetX: event.clientX - rect.left,
        offsetY: event.clientY - rect.top,
    };
    clearCustomCardHoverTabs();
    setCardDragging(item, true);
    setIgnoreMouseEvents(false);
    event.preventDefault();
}

async function completeCustom(item, achievement) {
    if (drag || settingsOpen || createModalOpen || achievement.checkCompletion()) return;
    achievement.isComplete = true;
    setCardCompleted(item, true);
    await window.achievementApi.completeCustomAchievement({ id: achievement.id });
    updateMousePassThrough(lastPointer);
}

function onMouseMove(event) {
    lastPointer = { clientX: event.clientX, clientY: event.clientY };
    if ((loginOpen && !loginHidden) || settingsOpen) {
        setIgnoreMouseEvents(false);
        return;
    }
    if (drag) {
        moveCard(drag.item, event.clientX - drag.offsetX, event.clientY - drag.offsetY);
        setTrashHighlighted(isPointerOverTrash(event.clientX, event.clientY));
        setIgnoreMouseEvents(false);
        return;
    }
    updateCustomCardHoverTabs(
        event.clientX,
        event.clientY,
        !settingsOpen && !createModalOpen
    );
    updateMousePassThrough(lastPointer);
}

async function onMouseUp(event) {
    if (!drag) return;
    const { item, achievement } = drag;
    const shouldDelete = isPointerOverTrash(event.clientX, event.clientY);

    setCardDragging(item, false);
    setTrashHighlighted(false);
    drag = null;

    if (shouldDelete) {
        removeCard(item);
        refreshAddButton();
        if (getVisibleCardCount() === 0) {
            showMessage("No achievements shown. Click + to create a custom achievement.");
            hasMessage = true;
            syncOverlayVisibility();
        }
        await window.achievementApi.deleteAchievement({
            id: achievement.id,
            isCustom: achievement.isCustom,
        });
    }

    updateMousePassThrough(event);
}

function openSettings() {
    if (!isEditMode || createModalOpen) return;
    settingsOpen = true;
    clearCustomCardHoverTabs();
    showSettings();
    syncOverlayVisibility();
    setIgnoreMouseEvents(false);
}

function closeSettings() {
    if (capturingShortcut) finishShortcutCapture(null);
    settingsOpen = false;
    hideSettings();
    syncOverlayVisibility();
    updateMousePassThrough(lastPointer);
}

function openCreateModal() {
    if (!isEditMode || settingsOpen || getVisibleCardCount() >= VISIBLE_COUNT) return;
    editingTarget = null;
    createModalOpen = true;
    clearCustomCardHoverTabs();
    syncOverlayVisibility();
    window.achievementApi.setWindowFocusable(true);
    showCreateModal();
    setIgnoreMouseEvents(false);
}

function openEditModal(item, achievement) {
    if (!achievement.isCustom || achievement.checkCompletion()) return;
    if (drag || settingsOpen || createModalOpen) return;
    editingTarget = { item, achievement };
    createModalOpen = true;
    clearCustomCardHoverTabs();
    syncOverlayVisibility();
    window.achievementApi.setWindowFocusable(true);
    showCreateModal({
        title: achievement.name,
        description: achievement.description,
    });
    setIgnoreMouseEvents(false);
}

function closeCreateModal() {
    editingTarget = null;
    createModalOpen = false;
    hideCreateModal();
    window.achievementApi.setWindowFocusable(false);
    syncOverlayVisibility();
    updateMousePassThrough(lastPointer);
}

async function saveCustomAchievement() {
    const { title, description } = getCustomAchievementFormValues();
    if (!title.trim()) {
        showFormError("Please enter a title for the achievement.");
        return;
    }

    if (editingTarget) {
        if (editingTarget.achievement.checkCompletion()) {
            showFormError("Completed custom achievements cannot be modified.");
            return;
        }
        const result = await window.achievementApi.updateCustomAchievement({
            id: editingTarget.achievement.id,
            title,
            description,
        });
        if (result.error) {
            showFormError(result.error);
            return;
        }
        editingTarget.achievement.name = result.achievement.name;
        editingTarget.achievement.description = result.achievement.description;
        updateCardContent(editingTarget.item, editingTarget.achievement);
        closeCreateModal();
        return;
    }

    if (getVisibleCardCount() >= VISIBLE_COUNT) {
        showFormError("Maximum of 5 achievements reached. Delete one first.");
        return;
    }

    const result = await window.achievementApi.createCustomAchievement({
        title,
        description,
    });
    if (result.error) {
        showFormError(result.error);
        return;
    }

    const created = toAchievementModel(result.achievement);
    const slot = getNextAvailableSlot(VISIBLE_COUNT);
    addCard(created, slot, beginDrag, completeCustom, openEditModal);

    hideMessage();
    hasMessage = false;
    refreshAddButton();
    closeCreateModal();
}

function toAccelerator(event) {
    const code = event.code;
    let key = null;
    if (/^Key[A-Z]$/.test(code)) key = code.slice(3);
    else if (/^Digit[0-9]$/.test(code)) key = code.slice(5);
    else if (/^F([1-9]|1[0-2])$/.test(code)) key = code;
    else if (/^Arrow(Up|Down|Left|Right)$/.test(code)) key = code.slice(5);
    else if (["Space", "Tab", "Enter", "Backspace", "Delete", "Insert", "Home", "End", "PageUp", "PageDown"].includes(code)) key = code;
    if (!key) return null;

    const modifiers = [];
    if (event.ctrlKey) modifiers.push("CommandOrControl");
    if (event.altKey) modifiers.push("Alt");
    if (event.shiftKey) modifiers.push("Shift");
    if (!event.ctrlKey && !event.altKey && !/^F\d+$/.test(key)) return null;
    return [...modifiers, key].join("+");
}

function startShortcutCapture() {
    if (capturingShortcut) return;
    capturingShortcut = true;
    window.achievementApi.pauseShortcut();
    window.achievementApi.setWindowFocusable(true);
    hideShortcutError();
    showShortcutPrompt();
}

async function finishShortcutCapture(accelerator) {
    capturingShortcut = false;
    window.achievementApi.setWindowFocusable(false);
    const result = await window.achievementApi.setShortcut(accelerator);
    showShortcut(result.shortcut);
    if (result.error) showShortcutError(result.error);
    else hideShortcutError();
}

function captureShortcutKey(event) {
    event.preventDefault();
    if (event.key === "Escape") {
        finishShortcutCapture(null);
        return;
    }
    if (["Control", "Alt", "Shift", "Meta"].includes(event.key)) return;
    const accelerator = toAccelerator(event);
    if (!accelerator) {
        showShortcutError("Hold Ctrl or Alt while pressing a key, or use F1-F12.");
        return;
    }
    finishShortcutCapture(accelerator);
}

function onKeyDown(event) {
    if (capturingShortcut) {
        captureShortcutKey(event);
        return;
    }
    if (event.key !== "Escape") return;
    if (createModalOpen) {
        closeCreateModal();
    } else if (settingsOpen) {
        closeSettings();
    } else if (loginOpen) {
        quitApp();
    }
}

// Dani - Added this feature since I don't think it's in yet. Very simple and intuitive.
function quitApp() {
    window.achievementApi.quitApp();
}

async function startOpacity() {
    onOpacityChange(setAchievementOpacity);
    onOpacityCommit((value) => window.achievementApi.saveOpacity(value));

    const opacity = await window.achievementApi.loadOpacity();
    setOpacityValue(opacity);
    setAchievementOpacity(opacity);
}

function showAchievements(achievements) {
    achievements.forEach((achievement) => achievement.getProgressPercentage());
    const custom = achievements.filter((achievement) => achievement.isCustom);
    const steam = achievements.filter(
        (achievement) => !achievement.isCustom && !achievement.checkCompletion()
    );

    const visible = [
        ...custom.slice(0, VISIBLE_COUNT),
        ...pickRandom(steam, Math.max(0, VISIBLE_COUNT - custom.length)),
    ];

    clearCards();
    visible.forEach((achievement, index) => {
        addCard(achievement, index, beginDrag, completeCustom, openEditModal);
    });

    if (visible.length === 0) {
        showMessage("All achievements completed!");
        hasMessage = true;
    } else {
        hideMessage();
        hasMessage = false;
    }

    refreshAddButton();
    syncOverlayVisibility();
}

async function openLogin() {
    if (capturingShortcut) await finishShortcutCapture(null);
    loginOpen = true;
    settingsOpen = false;
    hideSettings();
    clearCards();
    hideMessage();
    setIgnoreMouseEvents(false, true);
    await window.achievementApi.setTypingEnabled(true);
    showLogin();
    window.achievementApi.setLoginMode(true);
}

function applyLoginVisibility(visible) {
    loginHidden = !visible;
    setLoginScreenVisible(visible);
    if (visible) {
        setIgnoreMouseEvents(false, true);
        window.achievementApi.setTypingEnabled(true);
        return;
    }
    setIgnoreMouseEvents(true, true);
    window.achievementApi.setTypingEnabled(false);
}

function closeLogin() {
    loginOpen = false;
    loginHidden = false;
    window.achievementApi.setLoginMode(false);
    hideLogin();
    window.achievementApi.setTypingEnabled(false);
    setIgnoreMouseEvents(!lastPointer || !isOverInteractable(lastPointer));
}

async function submitLogin(userCode, key) {
    setLoginBusy(true);
    const result = await window.achievementApi.login(userCode, key);
    if (result.error) {
        setLoginBusy(false);
        showLoginError(result.error);
        return;
    }
    closeLogin();
    showMessage("Loading achievements from Steam...");
    await loadAchievements();
}

async function logout() {
    await window.achievementApi.logout();
    await openLogin();
}

export async function startOverlay() {
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mouseleave", clearCustomCardHoverTabs);
    window.achievementApi.onEditModeChanged(setEditMode);
    window.achievementApi.onLoginVisibility(applyLoginVisibility);
    onGearClick(openSettings);
    onBackClick(closeSettings);
    onShortcutClick(startShortcutCapture);
    onLogoutClick(logout);
    onAchievementSizeInput(applyAchievementScale);
    onAchievementSizeChange(async (scale) => {
        const savedScale = await window.achievementApi.setAchievementScale(scale);
        applyAchievementScale(savedScale);
    });
    onLoginSubmit(submitLogin);
    document.querySelectorAll(".panel-close").forEach((button) => {
        button.addEventListener("click", (event) => {
            event.stopPropagation();
            window.achievementApi.quit();
        });
    });
    showShortcut(await window.achievementApi.getShortcut());
    onQuitClick(quitApp);
    onAddClick(openCreateModal);
    onSaveCustomClick(saveCustomAchievement);
    onCancelCustomClick(closeCreateModal);
    setEditMode(false);

    await startOpacity();

    const savedScale = await window.achievementApi.getAchievementScale();
    applyAchievementScale(savedScale);

    if (await window.achievementApi.hasCredentials()) {
        await loadAchievements();
    } else {
        await openLogin();
    }
}

async function loadAchievements() {
    const payload = await window.achievementApi.loadAchievements();
    if (payload.error) {
        showMessage(payload.error);
        hasMessage = true;
        refreshAddButton();
        syncOverlayVisibility();
        return;
    }
    showAchievements(payload.achievements.map(toAchievementModel));
}

startOverlay();
