// Draws the achievement cards and status message.
function list() {
    return document.getElementById("achievement-list");
}

function message() {
    return document.getElementById("empty-message");
}

export function showMessage(text) {
    const element = message();
    element.hidden = false;
    element.textContent = text;
}

export function hideMessage() {
    message().hidden = true;
}

export function clearCards() {
    list().replaceChildren();
}

export function getVisibleCardCount() {
    return list().children.length;
}

export function getNextAvailableSlot(maxSlots = 5) {
    const used = new Set(
        Array.from(list().children, (child) => Number(child.dataset.slot))
    );
    for (let slot = 0; slot < maxSlots; slot++) {
        if (!used.has(slot)) return slot;
    }
    return list().children.length;
}

export function removeCard(item) {
    if (item && item.parentElement === list()) {
        item.remove();
    }
}

export function setOverlayContentVisible(cardsVisible, messageVisible) {
    list().hidden = !cardsVisible;
    message().hidden = !messageVisible;
}

export function setAchievementScale(scale) {
    list().style.setProperty("--achievement-scale", String(scale));
}

const HOVER_MARGIN_DEFAULT = 24;
const HOVER_MARGIN_RIGHT = 36;

export function addCard(achievement, slot, onMouseDown, onCompleteClick, onEditClick) {
    const item = document.createElement("li");
    item.className = "achievement slot-" + slot + " interactive";
    item.dataset.slot = String(slot);
    item.dataset.id = achievement.id;
    item.dataset.custom = String(Boolean(achievement.isCustom));
    setCardCompleted(item, achievement.checkCompletion());

    const name = document.createElement("div");
    name.className = "achievement-name";
    name.textContent = achievement.name;
    item.appendChild(name);

    const description = document.createElement("div");
    description.className = "achievement-description";
    description.textContent = achievement.description;
    item.appendChild(description);

    const percentage = achievement.getProgressPercentage();
    if (typeof percentage === "number") {
        const bar = document.createElement("div");
        bar.className = "achievement-progress";
        const fill = document.createElement("div");
        fill.className = "achievement-progress-fill";
        fill.style.width = percentage + "%";
        bar.appendChild(fill);
        item.appendChild(bar);

        const text = document.createElement("div");
        text.className = "achievement-progress-text";
        text.textContent = achievement.currentProgress + " / " + achievement.requiredProgress;
        item.appendChild(text);
    }

    if (achievement.isCustom) {
        const tabs = document.createElement("div");
        tabs.className = "achievement-hover-tabs interactive";

        const completeTab = document.createElement("button");
        completeTab.type = "button";
        completeTab.className = "achievement-tab-button achievement-complete-tab interactive";
        completeTab.title = "Mark achievement complete";
        completeTab.setAttribute("aria-label", "Mark achievement complete");
        completeTab.innerHTML =
            '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';

        completeTab.addEventListener("mousedown", (event) => {
            event.stopPropagation();
        });
        completeTab.addEventListener("click", (event) => {
            event.stopPropagation();
            if (onCompleteClick) {
                onCompleteClick(item, achievement);
            }
        });
        tabs.appendChild(completeTab);

        const editTab = document.createElement("button");
        editTab.type = "button";
        editTab.className = "achievement-tab-button achievement-edit-tab interactive";
        editTab.title = "Edit custom achievement";
        editTab.setAttribute("aria-label", "Edit custom achievement");
        editTab.innerHTML =
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>';

        editTab.addEventListener("mousedown", (event) => {
            event.stopPropagation();
        });
        editTab.addEventListener("click", (event) => {
            event.stopPropagation();
            if (onEditClick && !achievement.checkCompletion()) {
                onEditClick(item, achievement);
            }
        });
        tabs.appendChild(editTab);

        item.appendChild(tabs);

        item.addEventListener("dblclick", (event) => {
            if (event.button !== 0 || achievement.checkCompletion()) return;
            if (onEditClick) {
                onEditClick(item, achievement);
            }
        });
    }

    item.addEventListener("mousedown", (event) => {
        if (event.button !== 0) return;
        onMouseDown(item, achievement, event);
    });

    list().appendChild(item);
    return item;
}

export function updateCardContent(item, achievement) {
    const nameEl = item.querySelector(".achievement-name");
    const descEl = item.querySelector(".achievement-description");
    if (nameEl) nameEl.textContent = achievement.name;
    if (descEl) descEl.textContent = achievement.description;
}

export function setCardCompleted(item, completed) {
    const isCompleted = Boolean(completed);
    item.dataset.complete = String(isCompleted);
    item.classList.toggle("completed", isCompleted);
    if (isCompleted) {
        item.classList.remove("show-complete-tab");
    }
}

export function clearCustomCardHoverTabs() {
    for (const item of list().children) {
        item.classList.remove("show-complete-tab");
    }
}

export function updateCustomCardHoverTabs(clientX, clientY, enabled) {
    if (!enabled) {
        clearCustomCardHoverTabs();
        return;
    }
    for (const item of list().children) {
        if (item.dataset.custom !== "true" || item.dataset.complete === "true") continue;
        const rect = item.getBoundingClientRect();
        const isNear =
            clientX >= rect.left - HOVER_MARGIN_DEFAULT &&
            clientX <= rect.right + HOVER_MARGIN_RIGHT &&
            clientY >= rect.top - HOVER_MARGIN_DEFAULT &&
            clientY <= rect.bottom + HOVER_MARGIN_DEFAULT;
        item.classList.toggle("show-complete-tab", isNear);
    }
}

export function moveCard(item, left, top) {
    item.style.right = "auto";
    item.style.bottom = "auto";
    item.style.left = left + "px";
    item.style.top = top + "px";
}

export function setCardDragging(item, dragging) {
    item.classList.toggle("dragging", dragging);
}

export function setAchievementOpacity(value) {
    document.documentElement.style.setProperty("--achievement-opacity", String(value));
}
