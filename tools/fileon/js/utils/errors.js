export function showError(title, description, details = "") {
    console.log("[FileOn] Error shown:", title, description, details);
    const errorModal = document.querySelector(".error-modal");

    errorModal.hidden = false;

    if (!(errorModal instanceof HTMLDialogElement)) {
        throw new Error("Error modal não encontrado nesta página.");
    }

    errorModal.querySelector(".error-title").textContent = title;
    errorModal.querySelector(".error-description").textContent = description;
    errorModal.querySelector(".error-details").textContent = details;

    const closeButton = errorModal.querySelector(".close-error");

    if (!(closeButton instanceof HTMLButtonElement)) {
        throw new Error("Botão de fechar do error modal não encontrado.");
    }

    closeButton.onclick = () => errorModal.close();

    if (!errorModal.open) {
        errorModal.showModal();
    }
}