const fileInput = document.getElementById("pdf-file");
const filename = document.getElementById("filename");
const detectedFormat = document.getElementById("detected-format");
const status = document.getElementById("status");
const metadata = document.getElementById("metadata");
const detailsSection = document.getElementById("details-section");
const detailsList = document.getElementById("details");

const fields = [
    ["title", "Title"],
    ["author", "Author"],
    ["subject", "Subject"],
    ["creator", "Creator"],
    ["producer", "Producer"],
    ["creationDate", "Creation Date"],
    ["modificationDate", "Modification Date"],
    ["keywords", "Keywords"],
    ["software", "Software"],
    ["description", "Description"],
    ["copyright", "Copyright"]
];

const xmpFields = fields.map(([key]) => key);
const exifFields = [
    "creator", "software", "description", "creationDate",
    "modificationDate", "copyright"
];
const pngTextFields = [
    "title", "author", "description", "creationDate", "software", "copyright"
];
const pdfFields = [
    "title", "author", "subject", "creator", "producer",
    "creationDate", "modificationDate", "keywords"
];
const docxFields = [
    "title", "author", "subject", "creationDate",
    "modificationDate", "keywords", "software", "description", "copyright"
];
const odtFields = [
    "title", "author", "subject", "creator", "creationDate",
    "modificationDate", "keywords", "software", "description", "copyright"
];

function isEmpty(value) {
    return value === undefined || value === null || String(value).trim() === "";
}

function setValue(values, key, value) {
    if (isEmpty(values[key]) && !isEmpty(value)) {
        values[key] = String(value).trim();
    }
}

function createInspection(format, supportedFields = [], values = {}, details = []) {
    const supported = new Set(supportedFields);
    const fieldResults = {};

    fields.forEach(([key]) => {
        if (!isEmpty(values[key])) {
            fieldResults[key] = { status: "populated", value: String(values[key]) };
        } else if (supported.has(key)) {
            fieldResults[key] = { status: "empty", value: "Empty (not set)" };
        } else {
            fieldResults[key] = {
                status: "unsupported",
                value: "Unsupported for this format"
            };
        }
    });

    return { format, fields: fieldResults, details };
}

function formatDate(value) {
    if (value instanceof Date) {
        return Number.isNaN(value.getTime()) ? "" : value.toLocaleString();
    }

    if (isEmpty(value)) {
        return "";
    }

    const original = String(value).trim();
    const normalized = original.replace(
        /^(\d{4}):(\d{2}):(\d{2})(?=\s|$)/,
        "$1-$2-$3"
    );
    const parsed = new Date(normalized);
    return Number.isNaN(parsed.getTime()) ? original : parsed.toLocaleString();
}

function decode(bytes, encoding = "utf-8") {
    return new TextDecoder(encoding).decode(bytes);
}

function ascii(bytes, start, end) {
    let value = "";
    for (let index = start; index < end; index++) {
        value += String.fromCharCode(bytes[index]);
    }
    return value;
}

function readCString(bytes, start, end, encoding = "utf-8") {
    let terminator = start;
    while (terminator < end && bytes[terminator] !== 0) {
        terminator++;
    }
    return {
        value: decode(bytes.subarray(start, terminator), encoding),
        next: terminator + 1
    };
}

function parseXml(xmlText, label) {
    const document = new DOMParser().parseFromString(xmlText, "application/xml");
    if (document.querySelector("parsererror")) {
        throw new Error(`Invalid ${label} XML.`);
    }
    return document;
}

function xmlValues(document, localNames) {
    const names = new Set(localNames.map(name => name.toLowerCase()));
    const values = [];

    for (const element of document.getElementsByTagName("*")) {
        const localName = (element.localName || "").toLowerCase();
        const isRdfDescription = localName === "description" &&
            (element.localName === "Description" ||
                element.namespaceURI === "http://www.w3.org/1999/02/22-rdf-syntax-ns#");
        if (names.has(localName) && !isRdfDescription) {
            const listItems = Array.from(element.getElementsByTagName("*"))
                .filter(child => (child.localName || "").toLowerCase() === "li");
            const candidates = listItems.length
                ? listItems.map(item => item.textContent.trim())
                : [element.textContent.trim()];
            values.push(...candidates.filter(value => !isEmpty(value)));
        }

        for (const attribute of element.attributes) {
            if (names.has((attribute.localName || "").toLowerCase()) &&
                !isEmpty(attribute.value)) {
                values.push(attribute.value.trim());
            }
        }
    }

    return values;
}

function xmlValue(document, ...localNames) {
    return xmlValues(document, localNames)[0] || "";
}

function applyXmp(document, values) {
    setValue(values, "title", xmlValue(document, "title"));
    setValue(values, "author", xmlValue(document, "author"));
    setValue(values, "subject", xmlValues(document, ["subject"]).join(", "));
    setValue(values, "creator", xmlValue(document, "creator"));
    setValue(values, "producer", xmlValue(document, "producer"));
    setValue(values, "software", xmlValue(document, "creatortool", "software"));
    setValue(values, "description", xmlValue(document, "description"));
    setValue(values, "creationDate", formatDate(xmlValue(document, "createdate")));
    setValue(values, "modificationDate", formatDate(xmlValue(document, "modifydate")));
    setValue(values, "keywords", xmlValue(document, "keywords") ||
        xmlValues(document, ["subject"]).join(", "));
    setValue(values, "copyright", xmlValue(document, "rights", "copyright"));
}

function parseTiff(bytes, start = 0, length = bytes.length) {
    let tiffStart = start;
    const tiffEnd = start + length;
    if (ascii(bytes, start, Math.min(start + 6, tiffEnd)) === "Exif\u0000\u0000") {
        tiffStart += 6;
    }
    if (tiffStart + 8 > tiffEnd) {
        throw new Error("Invalid EXIF metadata: TIFF header is truncated.");
    }

    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const byteOrder = ascii(bytes, tiffStart, tiffStart + 2);
    if (byteOrder !== "II" && byteOrder !== "MM") {
        throw new Error("Invalid EXIF metadata: byte order is not recognized.");
    }
    const littleEndian = byteOrder === "II";
    const read16 = offset => view.getUint16(offset, littleEndian);
    const read32 = offset => view.getUint32(offset, littleEndian);
    if (read16(tiffStart + 2) !== 42) {
        throw new Error("Invalid EXIF metadata: TIFF marker is not valid.");
    }

    const tags = {};
    const visited = new Set();
    const typeSizes = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 8: 2, 9: 4, 10: 8 };

    function readIfd(relativeOffset, depth = 0) {
        if (depth > 2 || relativeOffset === 0 || visited.has(relativeOffset)) {
            return;
        }
        visited.add(relativeOffset);

        const ifdStart = tiffStart + relativeOffset;
        if (ifdStart + 2 > tiffEnd) {
            return;
        }
        const count = read16(ifdStart);
        const entriesEnd = ifdStart + 2 + count * 12;
        if (entriesEnd + 4 > tiffEnd) {
            throw new Error("Invalid EXIF metadata: directory is truncated.");
        }

        for (let index = 0; index < count; index++) {
            const entry = ifdStart + 2 + index * 12;
            const tag = read16(entry);
            const type = read16(entry + 2);
            const itemCount = read32(entry + 4);
            const unitSize = typeSizes[type];
            if (!unitSize || itemCount > 100000) {
                continue;
            }

            const byteCount = itemCount * unitSize;
            const dataStart = byteCount <= 4 ? entry + 8 : tiffStart + read32(entry + 8);
            if (dataStart < tiffStart || dataStart + byteCount > tiffEnd) {
                continue;
            }

            if (type === 2 || type === 7) {
                tags[tag] = decode(bytes.subarray(dataStart, dataStart + byteCount), "latin1")
                    .replace(/\0+$/, "").trim();
            } else if ((type === 3 || type === 4) && itemCount === 1 && tag === 0x8769) {
                const subIfd = type === 3 ? read16(dataStart) : read32(dataStart);
                readIfd(subIfd, depth + 1);
            }
        }
    }

    readIfd(read32(tiffStart + 4));
    return tags;
}

function parsePng(bytes) {
    const signature = [137, 80, 78, 71, 13, 10, 26, 10];
    if (bytes.length < 8 || signature.some((value, index) => bytes[index] !== value)) {
        throw new Error("Invalid PNG signature.");
    }

    const values = {};
    const details = [];
    const supported = new Set(pngTextFields);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let offset = 8;
    let hasHeader = false;
    let hasEnd = false;

    function applyText(keyword, text) {
        const normalized = keyword.trim().toLowerCase();
        const fieldMap = {
            title: "title",
            author: "author",
            subject: "subject",
            creator: "creator",
            producer: "producer",
            software: "software",
            description: "description",
            copyright: "copyright",
            "creation time": "creationDate",
            "creation date": "creationDate",
            "modification time": "modificationDate",
            "modification date": "modificationDate",
            keywords: "keywords"
        };
        if (fieldMap[normalized]) {
            const key = fieldMap[normalized];
            supported.add(key);
            setValue(values, key, key.toLowerCase().includes("date") ? formatDate(text) : text);
        }
        details.push({ name: `PNG text: ${keyword}`, value: text });
    }

    while (offset + 12 <= bytes.length) {
        const length = view.getUint32(offset, false);
        const type = ascii(bytes, offset + 4, offset + 8);
        const dataStart = offset + 8;
        const dataEnd = dataStart + length;
        if (dataEnd + 4 > bytes.length) {
            throw new Error(`Truncated PNG ${type} chunk.`);
        }

        const data = bytes.subarray(dataStart, dataEnd);
        if (!hasHeader && (type !== "IHDR" || length !== 13)) {
            throw new Error("Invalid PNG: IHDR must be the first chunk.");
        }
        if (type === "IHDR") {
            if (hasHeader || offset !== 8 || length !== 13) {
                throw new Error("Invalid PNG image header.");
            }
            hasHeader = true;
        } else if (type === "tEXt") {
            const split = data.indexOf(0);
            if (split < 0) {
                throw new Error("Invalid PNG text chunk.");
            }
            applyText(decode(data.subarray(0, split), "latin1"),
                decode(data.subarray(split + 1), "latin1"));
        } else if (type === "zTXt") {
            const split = data.indexOf(0);
            if (split < 0 || data[split + 1] !== 0) {
                throw new Error("Invalid compressed PNG text chunk.");
            }
            if (!window.fflate) {
                throw new Error("fflate could not be loaded to read compressed PNG metadata.");
            }
            const text = decode(window.fflate.unzlibSync(data.subarray(split + 2)), "latin1");
            applyText(decode(data.subarray(0, split), "latin1"), text);
        } else if (type === "iTXt") {
            const keyword = readCString(data, 0, data.length, "latin1");
            let cursor = keyword.next;
            const compressed = data[cursor++];
            const compressionMethod = data[cursor++];
            const language = readCString(data, cursor, data.length);
            cursor = language.next;
            const translated = readCString(data, cursor, data.length);
            cursor = translated.next;
            let textBytes = data.subarray(cursor);
            if (compressed === 1) {
                if (compressionMethod !== 0 || !window.fflate) {
                    throw new Error("Unsupported compressed PNG international text chunk.");
                }
                textBytes = window.fflate.unzlibSync(textBytes);
            } else if (compressed !== 0) {
                throw new Error("Invalid PNG international text compression flag.");
            }
            const text = decode(textBytes);
            if (keyword.value === "XML:com.adobe.xmp") {
                applyXmp(parseXml(text, "PNG XMP"), values);
                xmpFields.forEach(key => supported.add(key));
                details.push({ name: "Embedded XMP metadata", value: "Present" });
            } else {
                applyText(keyword.value || translated.value, text);
            }
        } else if (type === "eXIf") {
            const exif = parseTiff(data);
            setExifValues(values, exif);
            exifFields.forEach(key => supported.add(key));
            details.push({ name: "EXIF metadata", value: "Present" });
        } else if (type === "IEND") {
            if (length !== 0) {
                throw new Error("Invalid PNG end chunk.");
            }
            hasEnd = true;
        }

        offset = dataEnd + 4;
        if (type === "IEND") {
            break;
        }
    }

    if (!hasHeader || !hasEnd) {
        throw new Error("PNG file is missing required image chunks.");
    }
    return { values, supported: [...supported], details };
}

function setExifValues(values, exif) {
    setValue(values, "description", exif[0x010e]);
    setValue(values, "creator", exif[0x013b]);
    setValue(values, "software", exif[0x0131]);
    setValue(values, "modificationDate", formatDate(exif[0x0132]));
    setValue(values, "creationDate", formatDate(exif[0x9003] || exif[0x9004]));
    setValue(values, "copyright", exif[0x8298]);
}

function parseJpeg(bytes) {
    if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
        throw new Error("Invalid JPEG signature.");
    }

    const values = {};
    const details = [];
    const supported = new Set(exifFields);
    let offset = 2;
    while (offset < bytes.length) {
        if (bytes[offset] !== 0xff) {
            throw new Error("Invalid JPEG marker sequence.");
        }
        while (bytes[offset] === 0xff) {
            offset++;
        }
        const marker = bytes[offset++];
        if (marker === 0xd9 || marker === 0xda) {
            break;
        }
        if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
            continue;
        }
        if (offset + 2 > bytes.length) {
            throw new Error("Truncated JPEG segment.");
        }
        const segmentLength = (bytes[offset] << 8) | bytes[offset + 1];
        const dataStart = offset + 2;
        const dataEnd = offset + segmentLength;
        if (segmentLength < 2 || dataEnd > bytes.length) {
            throw new Error("Invalid or truncated JPEG segment.");
        }
        const data = bytes.subarray(dataStart, dataEnd);

        if (marker === 0xfe) {
            details.push({ name: "JPEG comment", value: decode(data, "latin1").trim() });
        } else if (marker === 0xe1 && ascii(data, 0, Math.min(data.length, 6)) === "Exif\u0000\u0000") {
            setExifValues(values, parseTiff(data));
            details.push({ name: "EXIF metadata", value: "Present" });
        } else if (marker === 0xe1 &&
            ascii(data, 0, Math.min(data.length, 29)) === "http://ns.adobe.com/xap/1.0/\u0000") {
            applyXmp(parseXml(decode(data.subarray(29)), "JPEG XMP"), values);
            xmpFields.forEach(key => supported.add(key));
            details.push({ name: "Embedded XMP metadata", value: "Present" });
        }
        offset = dataEnd;
    }

    return { values, supported: [...supported], details };
}

function parseWebp(bytes) {
    if (bytes.length < 12 || ascii(bytes, 0, 4) !== "RIFF" ||
        ascii(bytes, 8, 12) !== "WEBP") {
        throw new Error("Invalid WebP RIFF header.");
    }
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const riffEnd = view.getUint32(4, true) + 8;
    if (riffEnd > bytes.length || riffEnd < 12) {
        throw new Error("Truncated WebP file.");
    }

    const values = {};
    const details = [];
    const supported = new Set(exifFields);
    let offset = 12;
    while (offset + 8 <= riffEnd) {
        const type = ascii(bytes, offset, offset + 4);
        const length = view.getUint32(offset + 4, true);
        const dataStart = offset + 8;
        const dataEnd = dataStart + length;
        if (dataEnd > riffEnd) {
            throw new Error(`Truncated WebP ${type} chunk.`);
        }
        const data = bytes.subarray(dataStart, dataEnd);
        if (type === "EXIF") {
            setExifValues(values, parseTiff(data));
            details.push({ name: "EXIF metadata", value: "Present" });
        } else if (type === "XMP ") {
            applyXmp(parseXml(decode(data), "WebP XMP"), values);
            xmpFields.forEach(key => supported.add(key));
            details.push({ name: "Embedded XMP metadata", value: "Present" });
        } else if (type === "ICCP") {
            details.push({ name: "ICC color profile", value: "Present" });
        }
        details.push({ name: "WebP chunk", value: `${type} (${length} bytes)` });
        offset = dataEnd + (length % 2);
    }
    return { values, supported: [...supported], details };
}

function parseSvg(bytes) {
    const document = parseXml(decode(bytes), "SVG");
    if ((document.documentElement.localName || "").toLowerCase() !== "svg") {
        throw new Error("The selected XML document is not an SVG image.");
    }

    const values = {};
    applyXmp(document, values);
    setValue(values, "title", xmlValue(document, "title"));
    setValue(values, "description", xmlValue(document, "description", "desc"));
    setValue(values, "creator", xmlValue(document, "creator"));
    setValue(values, "creationDate", formatDate(xmlValue(document, "createdate", "date")));
    setValue(values, "modificationDate", formatDate(xmlValue(document, "modifydate")));
    setValue(values, "keywords", xmlValues(document, ["subject", "keyword"]).join(", "));
    setValue(values, "copyright", xmlValue(document, "rights", "copyright"));

    const root = document.documentElement;
    const details = [];
    if (root.hasAttribute("viewBox")) {
        details.push({ name: "SVG viewBox", value: root.getAttribute("viewBox") });
    }
    if (root.hasAttribute("version")) {
        details.push({ name: "SVG version", value: root.getAttribute("version") });
    }
    if (document.getElementsByTagName("*").length > 1) {
        details.push({ name: "Embedded metadata", value: "Parsed from SVG/XML elements" });
    }
    return {
        values,
        supported: [
            "title", "author", "subject", "creator", "software",
            "description", "creationDate", "modificationDate",
            "keywords", "copyright"
        ],
        details
    };
}

function parseIco(bytes) {
    if (bytes.length < 6) {
        throw new Error("ICO header is truncated.");
    }
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (view.getUint16(0, true) !== 0 || view.getUint16(2, true) !== 1) {
        throw new Error("Invalid ICO header.");
    }
    const count = view.getUint16(4, true);
    if (count === 0 || 6 + count * 16 > bytes.length) {
        throw new Error("Invalid or truncated ICO directory.");
    }

    const details = [{ name: "Icon images", value: String(count) }];
    let embeddedPng;
    for (let index = 0; index < count; index++) {
        const entry = 6 + index * 16;
        const width = bytes[entry] || 256;
        const height = bytes[entry + 1] || 256;
        const size = view.getUint32(entry + 8, true);
        const imageOffset = view.getUint32(entry + 12, true);
        if (imageOffset + size > bytes.length) {
            throw new Error("ICO image data is truncated.");
        }
        details.push({
            name: `Icon ${index + 1}`,
            value: `${width} x ${height}, ${bytes[entry + 6]} bits per pixel`
        });
        if (!embeddedPng && size >= 8 &&
            ascii(bytes, imageOffset, imageOffset + 4) === "\u0089PNG") {
            embeddedPng = parsePng(bytes.subarray(imageOffset, imageOffset + size));
        }
    }

    if (embeddedPng) {
        details.push(...embeddedPng.details);
        return {
            values: embeddedPng.values,
            supported: embeddedPng.supported,
            details
        };
    }
    details.push({ name: "Metadata", value: "ICO/DIB image data has no standardized metadata fields." });
    return { values: {}, supported: [], details };
}

function parsePdf(buffer) {
    if (!window.PDFLib) {
        throw new Error("pdf-lib failed to load.");
    }
    return window.PDFLib.PDFDocument.load(buffer, { updateMetadata: false }).then(pdf => {
        const values = {
            title: pdf.getTitle(),
            author: pdf.getAuthor(),
            subject: pdf.getSubject(),
            creator: pdf.getCreator(),
            producer: pdf.getProducer(),
            creationDate: formatDate(pdf.getCreationDate()),
            modificationDate: formatDate(pdf.getModificationDate()),
            keywords: pdf.getKeywords()
        };
        return createInspection("PDF", pdfFields, values, [
            { name: "Pages", value: String(pdf.getPageCount()) }
        ]);
    });
}

function readXmlArchiveFile(archive, path, label) {
    const file = archive.file(path);
    return file ? file.async("text").then(text => parseXml(text, label)) : Promise.resolve(null);
}

async function parseDocx(archive) {
    const names = Object.keys(archive.files);
    if (!names.includes("word/document.xml")) {
        throw new Error("Invalid DOCX package: word/document.xml is missing.");
    }
    const core = await readXmlArchiveFile(archive, "docProps/core.xml", "DOCX core properties");
    const app = await readXmlArchiveFile(archive, "docProps/app.xml", "DOCX application properties");
    const values = {};
    if (core) {
        values.title = xmlValue(core, "title");
        values.author = xmlValue(core, "creator");
        values.subject = xmlValue(core, "subject");
        values.description = xmlValue(core, "description");
        values.creationDate = formatDate(xmlValue(core, "created"));
        values.modificationDate = formatDate(xmlValue(core, "modified"));
        values.keywords = xmlValue(core, "keywords");
        values.copyright = xmlValue(core, "rights");
    }
    if (app) {
        values.software = xmlValue(app, "application");
    }

    const details = [];
    const modifiedBy = core && xmlValue(core, "lastModifiedBy");
    if (!isEmpty(modifiedBy)) {
        details.push({ name: "Last modified by", value: modifiedBy });
    }
    const category = core && xmlValue(core, "category");
    if (!isEmpty(category)) {
        details.push({ name: "Category", value: category });
    }
    return createInspection("DOCX", docxFields, values, details);
}

async function parseOdt(archive) {
    if (!archive.file("content.xml")) {
        throw new Error("Invalid ODT package: content.xml is missing.");
    }
    const document = await readXmlArchiveFile(archive, "meta.xml", "ODT metadata");
    const values = {};
    if (document) {
        values.title = xmlValue(document, "title");
        values.author = xmlValue(document, "initial-creator");
        values.creator = xmlValue(document, "creator");
        values.subject = xmlValue(document, "subject");
        values.description = xmlValue(document, "description");
        values.software = xmlValue(document, "generator");
        values.creationDate = formatDate(xmlValue(document, "creation-date"));
        values.modificationDate = formatDate(xmlValue(document, "date"));
        values.keywords = xmlValues(document, ["keyword"]).join(", ");
        values.copyright = xmlValue(document, "rights");
    }
    return createInspection("ODT", odtFields, values, []);
}

function readZipComment(bytes) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const earliest = Math.max(0, bytes.length - 65557);
    for (let offset = bytes.length - 22; offset >= earliest; offset--) {
        if (view.getUint32(offset, true) === 0x06054b50) {
            const length = view.getUint16(offset + 20, true);
            if (offset + 22 + length <= bytes.length) {
                return decode(bytes.subarray(offset + 22, offset + 22 + length), "utf-8").trim();
            }
            throw new Error("Invalid ZIP archive comment.");
        }
    }
    return "";
}

function parseZipDetails(archive, bytes) {
    const entries = Object.values(archive.files).filter(file => !file.dir);
    const details = [
        { name: "File entries", value: String(entries.length) }
    ];
    const comment = readZipComment(bytes);
    if (!isEmpty(comment)) {
        details.push({ name: "Archive comment", value: comment });
    }
    entries.slice(0, 100).forEach(file => {
        const info = [];
        if (file.date instanceof Date && !Number.isNaN(file.date.getTime())) {
            info.push(`modified ${file.date.toLocaleString()}`);
        }
        if (file.comment) {
            info.push(`comment: ${file.comment}`);
        }
        details.push({
            name: `ZIP entry: ${file.name}`,
            value: info.join("; ") || "No entry comment or timestamp"
        });
    });
    if (entries.length > 100) {
        details.push({ name: "Additional entries", value: `${entries.length - 100} not displayed` });
    }
    return details;
}

async function parseZip(buffer, bytes, extension) {
    if (!window.JSZip) {
        throw new Error("JSZip failed to load.");
    }
    const archive = await window.JSZip.loadAsync(buffer);
    const names = Object.keys(archive.files);
    const hasDocxContent = names.includes("word/document.xml");
    const hasOdtContent = names.includes("content.xml") &&
        names.some(name => name.startsWith("META-INF/"));
    if (extension === "docx" || hasDocxContent) {
        return parseDocx(archive);
    }
    if (extension === "odt" || hasOdtContent) {
        return parseOdt(archive);
    }
    return createInspection("ZIP", [], {}, parseZipDetails(archive, bytes));
}

function tarString(bytes, start, length) {
    const end = start + length;
    let terminator = start;
    while (terminator < end && bytes[terminator] !== 0) {
        terminator++;
    }
    return decode(bytes.subarray(start, terminator), "utf-8").trim();
}

function parseTarNumber(bytes, start, length) {
    if (bytes[start] & 0x80) {
        let value = bytes[start] & 0x7f;
        for (let index = start + 1; index < start + length; index++) {
            value = value * 256 + bytes[index];
        }
        return value;
    }
    const raw = tarString(bytes, start, length).replace(/\0/g, "").trim();
    return raw ? Number.parseInt(raw, 8) : 0;
}

function parsePaxRecords(bytes) {
    const text = decode(bytes);
    const records = {};
    let offset = 0;
    while (offset < text.length) {
        const space = text.indexOf(" ", offset);
        if (space < 0) {
            throw new Error("Invalid TAR PAX metadata record.");
        }
        const recordLength = Number.parseInt(text.slice(offset, space), 10);
        if (!Number.isInteger(recordLength) || recordLength <= space - offset + 1 ||
            offset + recordLength > text.length) {
            throw new Error("Invalid TAR PAX metadata length.");
        }
        const record = text.slice(space + 1, offset + recordLength).replace(/\n$/, "");
        const separator = record.indexOf("=");
        if (separator > 0) {
            records[record.slice(0, separator)] = record.slice(separator + 1);
        }
        offset += recordLength;
    }
    return records;
}

function parseTar(bytes) {
    const details = [];
    const entries = [];
    let offset = 0;
    let globalPax = {};
    let nextPax = {};
    let nextLongName = "";

    while (offset + 512 <= bytes.length) {
        const header = bytes.subarray(offset, offset + 512);
        if (header.every(value => value === 0)) {
            break;
        }
        const storedChecksum = parseTarNumber(header, 148, 8);
        if (!Number.isFinite(storedChecksum)) {
            throw new Error("Invalid TAR header checksum.");
        }
        let checksum = 0;
        for (let index = 0; index < 512; index++) {
            checksum += index >= 148 && index < 156 ? 32 : header[index];
        }
        if (storedChecksum !== checksum) {
            throw new Error("TAR header checksum does not match.");
        }

        const size = parseTarNumber(header, 124, 12);
        if (!Number.isFinite(size) || size < 0) {
            throw new Error("Invalid TAR entry size.");
        }
        const dataStart = offset + 512;
        const dataEnd = dataStart + size;
        if (dataEnd > bytes.length) {
            throw new Error("TAR entry data is truncated.");
        }
        const type = String.fromCharCode(header[156] || 48);
        const payload = bytes.subarray(dataStart, dataEnd);

        if (type === "x" || type === "g") {
            const pax = parsePaxRecords(payload);
            if (type === "g") {
                globalPax = { ...globalPax, ...pax };
            } else {
                nextPax = pax;
            }
        } else if (type === "L") {
            nextLongName = tarString(payload, 0, payload.length);
        } else {
            const rawName = tarString(header, 0, 100);
            const prefix = tarString(header, 345, 155);
            let name = nextLongName || [prefix, rawName].filter(Boolean).join("/");
            const pax = { ...globalPax, ...nextPax };
            name = pax.path || name;
            const entryDate = pax.mtime
                ? new Date(Number(pax.mtime) * 1000)
                : new Date(parseTarNumber(header, 136, 12) * 1000);
            const mode = parseTarNumber(header, 100, 8).toString(8);
            const owner = pax.uname || tarString(header, 265, 32) ||
                String(parseTarNumber(header, 108, 8));
            const group = pax.gname || tarString(header, 297, 32) ||
                String(parseTarNumber(header, 116, 8));
            const paxDetails = Object.entries(pax)
                .filter(([key]) => !["path", "mtime", "uname", "gname"].includes(key))
                .map(([key, value]) => `${key}=${value}`);
            entries.push({
                name,
                value: [
                    `${size} bytes`,
                    `type ${type}`,
                    `mode ${mode}`,
                    `owner ${owner}:${group}`,
                    Number.isNaN(entryDate.getTime())
                        ? "invalid modification date"
                        : `modified ${entryDate.toLocaleString()}`,
                    ...paxDetails
                ].join("; ")
            });
            nextPax = {};
            nextLongName = "";
        }
        offset = dataStart + Math.ceil(size / 512) * 512;
    }

    if (entries.length === 0) {
        throw new Error("No valid TAR entries were found.");
    }
    details.push({ name: "TAR entries", value: String(entries.length) });
    entries.slice(0, 100).forEach(entry => {
        details.push({ name: `TAR entry: ${entry.name}`, value: entry.value });
    });
    if (entries.length > 100) {
        details.push({ name: "Additional entries", value: `${entries.length - 100} not displayed` });
    }
    return details;
}

function parseGzipHeader(bytes) {
    if (bytes.length < 10 || bytes[0] !== 0x1f || bytes[1] !== 0x8b) {
        throw new Error("Invalid GZIP header.");
    }
    const flags = bytes[3];
    if (flags & 0xe0) {
        throw new Error("GZIP header contains reserved flags.");
    }
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const timestamp = view.getUint32(4, true);
    let offset = 10;
    const details = [
        { name: "Compression method", value: bytes[2] === 8 ? "Deflate" : String(bytes[2]) },
        { name: "Operating system", value: String(bytes[9]) }
    ];
    if (flags & 4) {
        if (offset + 2 > bytes.length) {
            throw new Error("Truncated GZIP extra-field length.");
        }
        const extraLength = view.getUint16(offset, true);
        offset += 2 + extraLength;
        if (offset > bytes.length) {
            throw new Error("Truncated GZIP extra field.");
        }
        details.push({ name: "GZIP extra field", value: `${extraLength} bytes` });
    }
    if (flags & 8) {
        const name = readCString(bytes, offset, bytes.length, "latin1");
        if (name.next > bytes.length) {
            throw new Error("Truncated GZIP original filename.");
        }
        offset = name.next;
        if (name.value) {
            details.push({ name: "Original filename", value: name.value });
        }
    }
    if (flags & 16) {
        const comment = readCString(bytes, offset, bytes.length);
        if (comment.next > bytes.length) {
            throw new Error("Truncated GZIP comment.");
        }
        offset = comment.next;
        if (comment.value) {
            details.push({ name: "GZIP comment", value: comment.value });
        }
    }
    if (flags & 2) {
        offset += 2;
        if (offset > bytes.length) {
            throw new Error("Truncated GZIP header checksum.");
        }
    }
    if (timestamp) {
        details.push({ name: "GZIP modification time", value: formatDate(new Date(timestamp * 1000)) });
    }
    return {
        timestamp,
        details
    };
}

function looksLikeTar(bytes) {
    if (bytes.length < 512) {
        return false;
    }
    const magic = ascii(bytes, 257, 263);
    return magic === "ustar" || magic === "ustar ";
}

function inspectGzip(bytes) {
    if (!window.fflate) {
        throw new Error("fflate failed to load; GZIP data cannot be decompressed.");
    }
    const header = parseGzipHeader(bytes);
    const contents = window.fflate.gunzipSync(bytes);
    const values = {};
    if (header.timestamp) {
        values.modificationDate = formatDate(new Date(header.timestamp * 1000));
    }
    const supported = ["modificationDate"];
    const details = [...header.details, { name: "Decompressed size", value: `${contents.length} bytes` }];
    if (isTarData(contents)) {
        details.push(...parseTar(contents));
        return createInspection("TAR.GZ", supported, values, details);
    }
    return createInspection("GZIP", supported, values, details);
}

function isTarData(bytes) {
    if (looksLikeTar(bytes)) {
        return true;
    }
    if (bytes.length < 512) {
        return false;
    }
    const checksum = parseTarNumber(bytes, 148, 8);
    let sum = 0;
    for (let index = 0; index < 512; index++) {
        sum += index >= 148 && index < 156 ? 32 : bytes[index];
    }
    return checksum === sum;
}

function extensionOf(name) {
    const parts = name.toLowerCase().split(".");
    return parts.length > 1 ? parts[parts.length - 1] : "";
}

function detectFormat(bytes, file) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const extension = extensionOf(file.name);
    const signature = ascii(bytes, 0, Math.min(bytes.length, 12));

    if (signature.startsWith("%PDF-") ||
        ascii(bytes, 0, Math.min(bytes.length, 1024)).includes("%PDF-")) {
        return "PDF";
    }
    if (bytes.length >= 8 && [137, 80, 78, 71, 13, 10, 26, 10]
        .every((value, index) => bytes[index] === value)) {
        return "PNG";
    }
    if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
        return "JPEG";
    }
    if (bytes.length >= 12 && signature.startsWith("RIFF") &&
        ascii(bytes, 8, 12) === "WEBP") {
        return "WebP";
    }
    if (bytes.length >= 4 && view.getUint16(0, true) === 0 &&
        view.getUint16(2, true) === 1) {
        return "ICO";
    }
    if (bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b) {
        return "GZIP";
    }
    if (signature.startsWith("PK\u0003\u0004") || signature.startsWith("PK\u0005\u0006") ||
        signature.startsWith("PK\u0007\u0008")) {
        return "ZIP";
    }
    if (isTarData(bytes)) {
        return "TAR";
    }

    const text = decode(bytes.subarray(0, Math.min(bytes.length, 4096))).replace(/^\uFEFF/, "").trimStart();
    if (/<svg(?:\s|>)/i.test(text) ||
        (/^<\?xml[\s\S]*?>/i.test(text) && /<svg(?:\s|>)/i.test(text))) {
        return "SVG";
    }
    if (extension === "svg") {
        return "SVG";
    }
    if (extension === "docx") {
        return "DOCX";
    }
    if (extension === "odt") {
        return "ODT";
    }
    if (extension === "tar") {
        return "TAR";
    }
    if (["png", "jpg", "jpeg", "webp", "ico", "pdf", "zip", "gz"].includes(extension)) {
        return ({
            jpg: "JPEG",
            jpeg: "JPEG",
            gz: "GZIP"
        })[extension] || extension.toUpperCase();
    }
    if (extension === "json" || /^[\[{]/.test(text)) {
        return "JSON";
    }
    if (extension === "xml" || /^<\?xml\b/i.test(text)) {
        return "XML";
    }
    if (extension === "csv" || file.type === "text/csv") {
        return "CSV";
    }
    if (extension === "md" || extension === "markdown") {
        return "Markdown";
    }
    if (extension === "txt" || file.type.startsWith("text/")) {
        return "TXT";
    }
    return "Unknown / unsupported";
}

async function inspectArchive(bytes, format) {
    const buffer = bytes.buffer.slice(
        bytes.byteOffset,
        bytes.byteOffset + bytes.byteLength
    );
    return parseZip(buffer, bytes, format.toLowerCase());
}

async function inspectFile(file, bytes, format) {
    switch (format) {
        case "PDF":
            return parsePdf(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
        case "PNG":
        {
            const parsed = parsePng(bytes);
            return createInspection("PNG", parsed.supported, parsed.values, parsed.details);
        }
        case "JPEG": {
            const parsed = parseJpeg(bytes);
            return createInspection("JPEG", parsed.supported, parsed.values, parsed.details);
        }
        case "WebP": {
            const parsed = parseWebp(bytes);
            return createInspection("WebP", parsed.supported, parsed.values, parsed.details);
        }
        case "SVG": {
            const parsed = parseSvg(bytes);
            return createInspection("SVG", parsed.supported, parsed.values, parsed.details);
        }
        case "ICO": {
            const parsed = parseIco(bytes);
            return createInspection("ICO", parsed.supported, parsed.values, parsed.details);
        }
        case "DOCX":
        case "ODT":
        case "ZIP":
            return inspectArchive(bytes, format);
        case "TAR":
            return createInspection("TAR", [], {}, parseTar(bytes));
        case "GZIP":
            return inspectGzip(bytes);
        case "JSON": {
            const parsed = JSON.parse(decode(bytes));
            const kind = Array.isArray(parsed) ? "array" :
                parsed === null ? "null" : typeof parsed;
            return createInspection("JSON", [], {}, [
                { name: "JSON root type", value: kind },
                { name: "Metadata support", value: "JSON has no standardized metadata fields." }
            ]);
        }
        case "XML": {
            const document = parseXml(decode(bytes), "XML");
            return createInspection("XML", [], {}, [
                { name: "Root element", value: document.documentElement.localName },
                { name: "Metadata support", value: "XML has no standardized metadata fields." }
            ]);
        }
        case "TXT":
        case "Markdown":
        case "CSV":
            return createInspection(format, [], {}, [
                { name: "Metadata support", value: `${format} has no standardized metadata fields.` },
                { name: "File size", value: `${file.size} bytes` }
            ]);
        default:
            return createInspection(format, [], {}, [
                { name: "Metadata support", value: "This format is not supported." }
            ]);
    }
}

function renderInspection(result) {
    detectedFormat.textContent = result.format;
    fields.forEach(([key]) => {
        const element = document.getElementById(key.replace(/[A-Z]/g, match => `-${match.toLowerCase()}`));
        const field = result.fields[key];
        element.textContent = field.value;
        element.className = `field-value ${field.status}`;
    });

    detailsList.replaceChildren();
    result.details.forEach(detail => {
        const row = document.createElement("div");
        row.className = "metadata-row";
        const name = document.createElement("dt");
        name.textContent = detail.name;
        const value = document.createElement("dd");
        value.textContent = isEmpty(detail.value) ? "Empty (not set)" : String(detail.value);
        row.append(name, value);
        detailsList.append(row);
    });
    metadata.hidden = false;
    detailsSection.hidden = result.details.length === 0;
}

fileInput.addEventListener("change", async () => {
    const file = fileInput.files[0];
    if (!file) {
        return;
    }

    filename.textContent = file.name;
    detectedFormat.textContent = "Detecting...";
    status.textContent = "Reading file metadata...";
    status.classList.remove("error");
    metadata.hidden = true;
    detailsSection.hidden = true;
    detailsList.replaceChildren();
    fileInput.disabled = true;

    try {
        const buffer = await file.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        const format = detectFormat(bytes, file);
        detectedFormat.textContent = format;
        const result = await inspectFile(file, bytes, format);
        renderInspection(result);
        status.textContent = format === "Unknown / unsupported"
            ? "File type is not supported."
            : "Metadata inspection complete. Empty and unsupported fields are labeled.";
    } catch (error) {
        status.textContent = `Could not read metadata: ${error.message || "Unknown parsing error."}`;
        status.classList.add("error");
        console.error("Metadata inspection failed:", error);
    } finally {
        fileInput.disabled = false;
        fileInput.value = "";
    }
});
