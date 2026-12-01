import {
    renderConverters,
    setupDropdown,
    setupFileUpload,
    setupFileDropdown
} from "./ui-manager.js"

const converters = [
    {
        id: "image",
        name: "Image Converter",
        icon: "image",
        formats: ["png", "jpg", "jpeg", "webp"],
        conversions: ["png", "jpg", "jpeg", "webp"]
    },
    {
        id: "document",
        name: "Document Converter",
        icon: "description",
        formats: ["pdf", "docx", "txt"],
        conversions: ["pdf", "docx", "txt"]
    },
    {
        id: "text",
        name: "Text Converter",
        icon: "text_fields",
        formats: ["txt", "md", "html"],
        conversions: ["txt", "md", "html"]
    },
    {
        id: "data",
        name: "Data Converter",
        icon: "database",
        formats: ["json", "xml", "csv"],
        conversions: ["json", "xml", "csv"]
    },
    {
        id: "archive",
        name: "Archive Converter",
        icon: "folder_zip",
        formats: ["zip", "tar", "gz"],
        conversions: ["zip", "tar", "gz"]
    }
];

function detectFileType(file) {
    const extension = file.name.split(".").pop().toLowerCase();

    for (const converter of converters) {
        if (converter.formats.includes(extension)) {
            return converter;
        }
    }
    return null;
}

renderConverters(converters);
setupDropdown();

const openFileDropdown = setupFileDropdown();

setupFileUpload(detectFileType, openFileDropdown);