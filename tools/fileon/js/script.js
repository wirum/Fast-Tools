import {
    renderConverters,
    setupDropdown,
    setupFileUpload
} from "./ui-manager.js";

import {
    convertImage
} from "./converters/image-converter.js";

import {
    convertText
} from "./converters/text-converter.js";

import {
    convertDocument
} from "./converters/document-converter.js";

import {
    convertData
} from "./converters/data-converter.js";

const converters = [
    {
        id: "image",
        name: "Image Converter",
        icon: "image",
        formats: ["png", "jpg", "jpeg", "webp"],
        conversions: ["png", "jpg", "jpeg", "webp"],
        convert: convertImage
    },
    {
        id: "document",
        name: "Document Converter",
        icon: "description",
        formats: ["pdf", "docx", "txt"],
        conversions: ["pdf", "docx", "txt"],
        convert: convertDocument
    },
    {
        id: "text",
        name: "Text Converter",
        icon: "text_fields",
        formats: ["txt", "md", "html"],
        conversions: ["txt", "md", "html"],
        convert: convertText
    },
    {
        id: "data",
        name: "Data Converter",
        icon: "database",
        formats: ["json", "xml", "csv"],
        conversions: ["json", "xml", "csv"],
        convert: convertData
    },
    {
        id: "archive",
        name: "Archive Converter",
        icon: "folder_zip",
        formats: ["zip", "tar", "gz"],
        conversions: ["zip", "tar", "gz"],
    }
];

export function downloadFile(blob, filename) {
    const fileURL = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = fileURL;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => {
        URL.revokeObjectURL(fileURL);
    }, 1000);
}

renderConverters(converters);
setupDropdown();
setupFileUpload(converters);