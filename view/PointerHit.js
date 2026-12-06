export function isOverInteractable(event){
    const target = document.elementFromPoint(event.clientX, event.clientY);
    return target ? target.closest(".interactive") : null;
}