import {
    downloadFile
} from "../script.js";

function parseXML(node) {
    const result = {};

    node.children.forEach(child => {
        if (result[child.tagName]) {
            if (!Array.isArray(result[child.tagName])) {
                result[child.tagName] = [result[child.tagName]];
            }

            result[child.tagName].push(parseXML(child));
        } else {
            result[child.tagName] = parseXML(child);
        }
    });

    if (Object.keys(result).length === 0) {
        return node.textContent;
    }

    return result;
}

export async function convertData(file, format) {
    const extension = file.name.split(".").pop().toLowerCase();

    const content = await file.text();

    let data;

    if (extension === "json") {
        data = JSON.parse(content);
    }

    else if (extension === "xml") {
        const parser = new DOMParser();

        const xml = parser.parseFromString(content, "application/xml");

        if (xml.querySelector("parsererror")) {
            throw new Error("Invalid XML file");
        }

        data = parseXML(xml.documentElement);
    }

    else if (extension === "csv") {
        const rows = content.trim().split(/\r?\n/);

        const headers = rows[0].split(",");

        data = rows.slice(1).map(row => {
            const values = row.split(",");
            const entry = {};

            headers.forEach((header, index) => {
                entry[header] = values[index];
            });

            return entry;
        });
    }

    else {
        throw new Error("Unsupported input format");
    }

    let output;

    if (format === "json") {
        output = JSON.stringify(data, null, 4);
    }

    else if (format === "xml") {
        const serializer = new XMLSerializer();

        output = serializer.serializeToString(data);
    }

    else if (format === "csv") {
        const headers = Object.keys(data[0]);

        const rows = data.map(entry => {
            return headers.map(header => entry[header]).join(",");
        });

        output = [headers.join(","), ...rows].join("\n");
    }
}