export function renderConverters() {
    const conversionList = document.querySelector(".conversion-list");

    const converters = [
        {
            id: "image",
            name: "Image Converter",
            icon: "image"
        },
        {
            id: "document",
            name: "Document Converter",
            icon: "description"
        },
        {
            id: "text",
            name: "Text Converter",
            icon: "text_fields"
        },
        {
            id: "data",
            name: "Data Converter",
            icon: "database"
        },
        {
            id: "archive",
            name: "Archive Converter",
            icon: "folder_zip"
        }
    ];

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

    dropdownContent.hidden = true;

    dropdownHeader.addEventListener("click", () => {
        const isOpen = dropdownHeader.getAttribute("aria-expanded") === "true";

        dropdownContent.hidden = isOpen;
        dropdownHeader.setAttribute("aria-expanded", String(!isOpen));
    })
}