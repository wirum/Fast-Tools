export function renderConverters(converters) {
    const conversionList = document.querySelector(".conversion-list");
    converters.forEach(converter => {
        const button = document.createElement("button");

        button.classList.add("conversion-item");
        button.dataset.converter = converter.id;

        button.innerHTML = `
            <span class="material-symbols-outlined">
                ${converter.icon}
            </span>
            ${converter.name}
        `;

        conversionList.appendChild(button);
    });
}

export function setupDropdown() {
    const dropdownHeader = document.querySelector(".dropdown-header");
    const dropdownContent = document.querySelector(".dropdown-content");

    dropdownHeader.addEventListener("click", () => {
        const isOpen = dropdownHeader.getAttribute("aria-expanded") === "true";

        dropdownContent.classList.toggle("open");
        dropdownHeader.setAttribute("aria-expanded", String(!isOpen));
    });
}

export function setupFileUpload() {
    const selectFiles = document.querySelector(".select-files");
    const fileInput = document.querySelector(".file-input");

    fileInput.addEventListener("change", () => {
        const files = Array.from(fileInput.files);

        console.log(files);
    })

    selectFiles.addEventListener("click", () => {
        fileInput.click();
    });
}