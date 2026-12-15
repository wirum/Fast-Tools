import {
    downloadFile,
} from "../script.js";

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
    console.log("[FileOn] XML tag name:", tagName);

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

export async function convertData(file, format, onProgress) {
    const extension = file.name.split(".").pop().toLowerCase();

    console.log("[FileOn] Conversion started:", file.name, "Extension:", extension, "MIME type:", file.type || "unknown", "Converter: data", "Output format:", format);
    console.log("[FileOn] File received:", file.name);
    console.log("[FileOn] File extension:", extension);
    console.log("[FileOn] Output format:", format);

    onProgress?.(5, "Reading data file...");
    console.log("[FileOn] Data conversion step: reading input.", file.name);
    const content = await file.text()
    onProgress?.(20, "Parsing input data...");
    console.log("[FileOn] Input content:", content.slice(0, 100));

    let data;

    if (extension === "json") {
        console.log("[FileOn] Data conversion step: parsing JSON.", file.name);
        data = JSON.parse(content);
    } else if (extension === "xml") {
        console.log("[FileOn] Data conversion step: parsing XML.", file.name);
        const parser = new DOMParser();
        const xml = parser.parseFromString(content, "application/xml");

        if (xml.querySelector("parsererror")) {
            throw new Error("Invalid XML file.");
        }

        data = parseXML(xml.documentElement);
    } else if (extension === "csv") {
        console.log("[FileOn] Data conversion step: parsing CSV.", file.name);
        data = parseCSV(content);
    } else {
        throw new Error(`Unsupported input format: ${extension}`);
    }

    console.log("[FileOn] Conversion data:", data);
    onProgress?.(50, "Preparing output...");

    let output;

    if (format === "json") {
        output = JSON.stringify(data, null, 4);
    }

    else if (format === "xml") {
        output = createXML(data, "root");
    }

    else if (format === "csv") {
        if (!Array.isArray(data) || data.length === 0) {
            throw new Error("CSV output requires a non-empty array.");
        }

        if (typeof data[0] !== "object" || data[0] === null || Array.isArray(data[0])) {
            throw new Error("Invalid data structure for CSV.");
        }

        const headers = Object.keys(data[0]);

        const escapeCSV = value => {
            const text = String(value ?? "");

            if (/[",\r\n]/.test(text)) {
                return `"${text.replace(/"/g, '""')}"`;
            }

            return text;
        };

        const rows = data.map((entry, index) => {
            if (index % Math.max(1, Math.ceil(data.length / 20)) === 0) {
                onProgress?.(55 + (index / data.length) * 30, `Converting row ${index + 1} of ${data.length}...`);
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
    console.log("[FileOn] Data conversion step: output prepared.", file.name, "Output MIME type:", mimeType);

    const filename = `${file.name.split(".").slice(0, -1).join(".")}.${format}`;

    onProgress?.(90, "Preparing download...");
    downloadFile(blob, filename);
    console.log("[FileOn] Conversion finished:", file.name, "Output:", filename, "MIME type:", blob.type);

    return blob;
}