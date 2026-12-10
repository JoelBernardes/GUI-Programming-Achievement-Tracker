// Manages the trash drop zone, '+' button, and custom achievement creation modal.
const TRASH_HIT_PADDING = 8;

function trashButton() {
    return document.getElementById("trash-button");
}

function addButton() {
    return document.getElementById("add-achievement-button");
}

function createModal() {
    return document.getElementById("create-achievement-modal");
}

function createModalTitle() {
    return document.getElementById("create-achievement-title");
}

function titleInput() {
    return document.getElementById("custom-title-input");
}

function descriptionInput() {
    return document.getElementById("custom-description-input");
}

function formError() {
    return document.getElementById("custom-form-error");
}

function saveButton() {
    return document.getElementById("save-custom-achievement");
}

function cancelButton() {
    return document.getElementById("cancel-custom-achievement");
}

export function setAddButtonDisabled(disabled) {
    const button = addButton();
    button.disabled = Boolean(disabled);
    button.title = disabled
        ? "Maximum of 5 achievements reached. Drag one to the trash to make room."
        : "Create custom achievement";
}

export function isPointerOverTrash(clientX, clientY) {
    const button = trashButton();
    if (!button || button.closest("[hidden]")) return false;
    const rect = button.getBoundingClientRect();
    return (
        clientX >= rect.left - TRASH_HIT_PADDING &&
        clientX <= rect.right + TRASH_HIT_PADDING &&
        clientY >= rect.top - TRASH_HIT_PADDING &&
        clientY <= rect.bottom + TRASH_HIT_PADDING
    );
}

export function setTrashHighlighted(highlighted) {
    trashButton().classList.toggle("trash-active", Boolean(highlighted));
}

export function showCreateModal(initialValues = null) {
    const isEditing = Boolean(initialValues);
    createModalTitle().textContent = isEditing
        ? "Edit Custom Achievement"
        : "Create Custom Achievement";
    titleInput().value = isEditing ? initialValues.title ?? "" : "";
    descriptionInput().value = isEditing ? initialValues.description ?? "" : "";
    hideFormError();
    createModal().hidden = false;
    requestAnimationFrame(() => titleInput().focus());
}

export function hideCreateModal() {
    createModal().hidden = true;
    titleInput().value = "";
    descriptionInput().value = "";
    hideFormError();
}

export function showFormError(message) {
    const errorEl = formError();
    errorEl.textContent = message;
    errorEl.hidden = false;
}

export function hideFormError() {
    const errorEl = formError();
    errorEl.textContent = "";
    errorEl.hidden = true;
}

export function getCustomAchievementFormValues() {
    return {
        title: titleInput().value,
        description: descriptionInput().value,
    };
}

export function onAddClick(handler) {
    addButton().addEventListener("click", (event) => {
        event.stopPropagation();
        if (!addButton().disabled) {
            handler();
        }
    });
}

export function onSaveCustomClick(handler) {
    saveButton().addEventListener("click", (event) => {
        event.stopPropagation();
        handler();
    });
}

export function onCancelCustomClick(handler) {
    cancelButton().addEventListener("click", (event) => {
        event.stopPropagation();
        handler();
    });
}
