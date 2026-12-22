export function renderIcons() {
    if (window.lucide) lucide.createIcons();
}

export function setButtonState(buttons, icon, label) {
    buttons.innerHTML = `<i data-lucide="${icon}" aria-hidden="true"></i>`;
    buttons.setAttribute("aria-label", label);
    renderIcons();
}