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

export function setupFileUpload(detectFileType, openFileDropdown) {
    const selectFiles = document.querySelector(".select-files");
    const fileInput = document.querySelector(".file-input");
    const fileUpload = document.querySelector(".file-upload");

    function handleFiles(files) {
        const selectedFiles = Array.from(files);

        selectedFiles.forEach(file => {
            const converter = detectFileType(file);
            console.log(file.name, converter);
        });

        const convertersFound = selectedFiles.map(file => detectFileType(file));

        if (convertersFound.some(converter => converter !== null)) {
            openFileDropdown();
        }
    }

    selectFiles.addEventListener("click", () => {
        fileInput.click();
    });

    fileInput.addEventListener("change", () => {
        handleFiles(fileInput.files);
    });

    fileUpload.addEventListener("dragover", event => {
        event.preventDefault();
        fileUpload.classList.add("drag-over");
    });

    fileUpload.addEventListener("dragleave", event => {
        event.preventDefault();
        fileUpload.classList.remove("drag-over");
    });

    fileUpload.addEventListener("drop", event => {
        event.preventDefault();
        fileUpload.classList.remove("drag-over");

        handleFiles(event.dataTransfer.files);
    });
}

export function setupFileDropdown() {
    const conversionDropdown = document.querySelector(".conversion-types");
    const fileDropdown = document.querySelector(".file-conversion-types");

    const conversionHeader = document.querySelector(".dropdown-header");
    const fileHeader = document.querySelector(".file-dropdown-header");

    function openFileDropdown() {
        conversionDropdown.hidden = true;
        fileDropdown.hidden = false;

        fileHeader.setAttribute("aria-expanded", "true");
        fileDropdown.querySelector(".file-dropdown-content").classList.add("open");
    }
    return openFileDropdown;
}