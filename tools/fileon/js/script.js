import {
    renderConverters,
    renderFileTools,
    setupDropdown,
    setupFileUpload
} from "./ui-manager.js";

import {
    convertImage,
    setupCompressionTool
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
    convertArchive,
    extractArchive,
    downloadExtractedFile
} from "./converters/archive-converter.js";

import {
    setupReportExport
} from "./utils/conversion-report.js";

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
        formats: ["zip", "tar", "tar.gz"],
        conversions: ["zip", "tar", "tar.gz"],
        path: "pages/compresseds.html",
        convert: convertArchive
    }
];

const fileTools = [
    {
        id: "zip-tool",
        name: "Zip Tool",
        icon: "folder_zip",
        path: "pages/tools/zip-tool/zip-tool.html"
    },
    {
        id: "compress-tool",
        name: "Image Compressor",
        icon: "photo_size_select_small",
        path: "pages/tools/compress-tool/compress-tool.html"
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

const currentPage = document.body.dataset.page;

renderConverters(converters, currentPage);
renderFileTools(fileTools, currentPage);
setupDropdown();
setupFileUpload(converters);
setupReportExport();

console.log("Current page:", currentPage);
if (currentPage === "compress-tool") {
    setupCompressionTool();
}

// Apply festive theme during the holiday season (December 1st to December 27th)
const now = new Date();

if (now.getMonth() === 11 && now.getDate() <= 27) {
    if (currentPage === "index") {
        document.querySelector('link[href="css/style.css"]').href = 'css/festive/jolly.css';
    } else if (currentPage === "images" || currentPage === "documents" || currentPage === "texts" || currentPage === "data" || currentPage === "compresseds") {
        document.querySelector('link[href="../css/style.css"]').href = '../css/festive/jolly.css';
    } else {
        document.querySelector('link[href="../../../css/style.css"]').href = '../../../css/festive/jolly.css';
    }
    const hat = document.querySelector('.christmas-hat');

    if (hat) {
        hat.hidden = false;
    }
}