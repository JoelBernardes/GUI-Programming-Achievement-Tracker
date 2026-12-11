export function isOverInteractable(event){
    const target = document.elementFromPoint(event.clientX, event.clientY);
    return target ? target.closest(".interactive") : null;
}

export function isOverCompleteTab(event) {
    const target = document.elementFromPoint(event.clientX, event.clientY);
    return target ? target.closest(".achievement-hover-tabs") : null;
}