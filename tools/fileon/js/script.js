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

import {
    convertArchive
} from "./converters/archive-converter.js";

const converters = [
    {
        id: "image",
        name: "Image Converter",
        icon: "image",
        formats: ["png", "jpg", "jpeg", "webp", "svg"],
        conversions: ["png", "jpg", "jpeg", "webp", "ico"],
        path: "pages/images.html",
        convert: convertImage
    },
    {
        id: "document",
        name: "Document Converter",
        icon: "description",
        formats: ["pdf", "docx", "txt", "odt"], // --> TXT Here and in the text is proposital, because it can be a document and a text at once.
        conversions: ["pdf", "docx", "txt"],
        path: "pages/documents.html",
        convert: convertDocument
    },
    {
        id: "text",
        name: "Text Converter",
        icon: "text_fields",
        formats: ["txt", "md", "html"], // --> TXT Here and in the document is proposital, because it can be a document and a text at once.
        conversions: ["txt", "md", "html"],
        path: "pages/texts.html",
        convert: convertText
    },
    {
        id: "data",
        name: "Data Converter",
        icon: "database",
        formats: ["json", "xml", "csv"],
        conversions: ["json", "xml", "csv"],
        path: "pages/data.html",
        convert: convertData
    },
    {
        id: "compresseds",
        name: "Compressed files Converter",
        icon: "folder_zip",
        formats: ["zip", "tar.gz"],
        conversions: ["zip", "tar.gz"],
        path: "pages/compresseds.html",
        convert: convertArchive
    }
];

export function getFileType(extension) {
    if (["png", "jpg", "jpeg", "webp", "svg"].includes(extension)) {
        return "image";
    }

    if (["pdf", "docx", "txt", "odt"].includes(extension)) {
        return "document";
    }

    if (["txt", "md", "html"].includes(extension)) {
        return "text";
    }

    if (["json", "xml", "csv"].includes(extension)) {
        return "data";
    }

    if (["zip", "tar", "gz"].includes(extension)) {
        return "compresseds";
    }

    return null;
}

export function downloadFile(blob, filename) {
    console.log("[FileOn] Download started:", filename, "MIME type:", blob.type || "unknown", "Size:", blob.size, "bytes.");
    const fileURL = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = fileURL;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    console.log("[FileOn] Conversion completed:", filename, "MIME type:", blob.type || "unknown");

    setTimeout(() => {
        URL.revokeObjectURL(fileURL);
    }, 1000);
}

const currentPage = document.body.dataset.page;

renderConverters(converters, currentPage);
setupDropdown();
setupFileUpload(converters);