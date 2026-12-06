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

export function addCard(achievement, slot, onMouseDown) {
    const item = document.createElement("li");
    item.className = "achievement slot-" + slot;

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

    item.addEventListener("mousedown", (event) => {
        if (event.button !== 0) return;
        onMouseDown(item, event);
    });

    list().appendChild(item);
    return item;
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

export function cardUnderPointer(event) {
    const target = document.elementFromPoint(event.clientX, event.clientY);
    return target ? target.closest(".achievement") : null;
}

/**
 * Show or hide the achievement list and status message without clearing cards.
 */
export function setOverlayContentVisible(showCards, showEmptyMessage) {
    list().hidden = !showCards;
    message().hidden = !showEmptyMessage;
}
