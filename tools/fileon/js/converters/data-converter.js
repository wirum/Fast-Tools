import {
    downloadFile
} from "../script.js";

import {
    showError
} from "../utils/errors.js";

function parseXML(node) {
    const result = {};

    for (const child of node.children) {
        if (result[child.tagName]) {
            if (!Array.isArray(result[child.tagName])) {
                result[child.tagName] = [result[child.tagName]];
            }

            result[child.tagName].push(parseXML(child));
        } else {
            result[child.tagName] = parseXML(child);
        }
    };

    if (Object.keys(result).length === 0) {
        return node.textContent;
    }

    return result;
}

function parseCSV(input) {
    let content = input.replace(/^\uFEFF/, "");
    const rows = [];
    let row = [];
    let value = "";
    let insideQuotes = false;

    for (let i = 0; i < content.length; i++) {
        const char = content[i];
        const next = content[i + 1];

        if (char === '"') {
            if (insideQuotes && next === '"') {
                value += '"';
                i++;
            } else {
                insideQuotes = !insideQuotes;
            }
        }

        else if (char === "," && !insideQuotes) {
            row.push(value);
            value = "";
        }

        else if ((char === "\n" || char === "\r") && !insideQuotes) {
            if (char === "\r" && next === "\n") {
                i++;
            }

            if (row.length > 0 || value !== "") {
                row.push(value);
                rows.push(row);
            }

            row = [];
            value = "";
        }

        else {
            value += char;
        }
    }

    if (value || row.length > 0) {
        row.push(value);
        rows.push(row);
    }

    const headers = rows.shift();

    const duplicateHeaders = headers.filter(
        (header, index) => headers.indexOf(header) !== index
    );

    if (duplicateHeaders.length > 0) {
        const duplicates = [...new Set(duplicateHeaders)];

        showError(
            "Duplicate CSV headers",
            "The CSV file contains duplicate column names.",
            `Duplicate columns: ${duplicates.join(", ")}`
        );

        return null;
    }

    return rows.map(values => {
        const entry = {};

        headers.forEach((header, index) => {
            entry[header] = values[index] ?? "";
        });

        return entry;
    });
}

function escapeXML(value) { //caracteres especiais
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}


function createXML(data, tagName) {
    if (!/^[a-zA-Z_][\w.:-]*$/.test(tagName)) {
        throw new Error(`Invalid XML tag name: ${tagName}`);
    }

    if (Array.isArray(data)) {
        let content = "";

        for (const item of data) {
            content += createXML(item, "item");
        }

        return `<${tagName}>${content}</${tagName}>`;
    }

    if (typeof data === "object" && data !== null) {
        let content = "";

        Object.keys(data).forEach(key => {
            if (Array.isArray(data[key])) {
                data[key].forEach(item => {
                    content += createXML(item, key);
                });
            } else {
                content += createXML(data[key], key);
            }
        });

        return `<${tagName}>${content}</${tagName}>`;
    }

    return `<${tagName}>${escapeXML(data ?? "")}</${tagName}>`;
}

export async function convertData(file, format, onProgress, shouldDownload = true) {
    const extension = file.name.split(".").pop().toLowerCase();

    onProgress?.(5, "Reading data file...");
    const content = await file.text()
    onProgress?.(20, "Parsing input data...");

    let data;

    if (extension === "json") {
        data = JSON.parse(content);
    } else if (extension === "xml") {
        const parser = new DOMParser();
        const xml = parser.parseFromString(content, "application/xml");

        if (xml.querySelector("parsererror")) {
            throw new Error("Invalid XML file.");
        }

        data = parseXML(xml.documentElement);
    } else if (extension === "csv") {
        data = parseCSV(content);

        if (data === null) {
            return null;
        }
    } else {
        throw new Error(`Unsupported input format: ${extension}`);
    }

    onProgress?.(50, "Preparing output...");

    let output;

    if (format === "json") {
        output = JSON.stringify(data, null, 4);
    }

    else if (format === "xml") {
        output = createXML(data, "root");
    }

    else if (format === "csv") {
        let records = data;

        if (!Array.isArray(records) && records !== null && typeof records === "object") {
            const arrayProperties = Object.entries(records).filter(([, value]) => Array.isArray(value));

            if (arrayProperties.length > 1) {
                throw new Error("CSV output is ambiguous: multiple arrays were found. Provide a root-level array or an object with exactly one array-valued property.");
            }

            if (arrayProperties.length === 1) {
                records = arrayProperties[0][1];
            } else {
                throw new Error("CSV output requires a root-level array or an object with exactly one array-valued property.");
            }
        }

        if (!Array.isArray(records) || records.length === 0) {
            throw new Error("CSV output requires a non-empty array of records.");
        }

        if (typeof records[0] !== "object" || records[0] === null || Array.isArray(records[0])) {
            throw new Error("CSV output requires each array item to be a record object.");
        }

        if (records.some(record => typeof record !== "object" || record === null || Array.isArray(record))) {
            throw new Error("CSV output requires every array item to be a record object.");
        }

        const headers = Object.keys(records[0]);

        const escapeCSV = value => {
            const text = String(value ?? "");

            if (/[",\r\n]/.test(text)) {
                return `"${text.replace(/"/g, '""')}"`;
            }

            return text;
        };

        const rows = records.map((entry, index) => {
            if (index % Math.max(1, Math.ceil(records.length / 20)) === 0) {
                onProgress?.(55 + (index / records.length) * 30, `Converting row ${index + 1} of ${records.length}...`);
            }

            return headers.map(header => {
                return escapeCSV(entry[header]);
            }).join(",");
        });

        output = [headers.map(escapeCSV).join(","), ...rows].join("\n");
    }

    else {
        throw new Error(`Unsupported output format: ${format}`);
    }

    let mimeType = "text/plain;charset=utf-8";

    if (format === "json") {
        mimeType = "application/json;charset=utf-8";
    }

    else if (format === "xml") {
        mimeType = "application/xml;charset=utf-8";
    }

    else if (format === "csv") {
        mimeType = "text/csv;charset=utf-8";
    }

    let fileContent = output;

    if (format === "csv") {
        fileContent = "\uFEFF" + output;
    }

    const blob = new Blob([fileContent], { type: mimeType });

    const filename = `${file.name.split(".").slice(0, -1).join(".")}.${format}`;

    if (shouldDownload) {
        onProgress?.(90, "Preparing download...");
        downloadFile(blob, filename);
    }

    return {
        blob: blob,
        filename: filename
    };
}
