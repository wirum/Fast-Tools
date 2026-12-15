
import {
    downloadFile
} from "../script.js";

import {
    decodeText
} from "../utils/text-decoder.js";

export async function convertDocument(file, format, onProgress) {
    const extension = file.name.split(".").pop().toLowerCase();
    console.log("[FileOn] Conversion started:", file.name, "Extension:", extension, "MIME type:", file.type || "unknown", "Converter: document", "Output format:", format);
    console.log("[FileOn] File received:", file.name);
    console.log("[FileOn] File extension:", extension);
    console.log("[FileOn] Output format:", format);

    let content;

    const isPdf = file.name.toLowerCase().endsWith(".pdf");
    const isDocx = file.name.toLowerCase().endsWith(".docx");
    const isODT = file.name.toLowerCase().endsWith(".odt");
    onProgress?.(5, "Reading document...");

    if (isDocx) {
        console.log("[FileOn] Document conversion step: extracting DOCX.", file.name);
        onProgress?.(20, "Extracting DOCX content...");
        const result = await mammoth.extractRawText({
            arrayBuffer: await file.arrayBuffer()
        });

        content = result.value;
        onProgress?.(60, "Document content extracted...");
    } else if (isODT) {
        console.log("[FileOn] Document conversion step: extracting ODT.", file.name);
        onProgress?.(20, "Extracting ODT content...");
        content = await extractODT(file);
        onProgress?.(60, "Document content extracted...");
    } else if (isPdf && (format === "docx" || format === "txt")) {
        console.log("[FileOn] Document conversion step: extracting PDF pages.", file.name);
        onProgress?.(20, "Reading PDF...");
        const buffer = await file.arrayBuffer();

        const pdf = await pdfjsLib.getDocument({
            data: buffer
        }).promise;

        content = "";
        onProgress?.(30, "Extracting PDF pages...");

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();

            const progress = 30 + (i / pdf.numPages) * 30;
            onProgress?.(progress, `Extracting page ${i} of ${pdf.numPages}...`);

            console.log("[FileOn] PDF page text items:", textContent.items.slice(0, 15));

            console.log("[FileOn] PDF page:", i);
            console.log("[FileOn] PDF items found:", textContent.items.length);

            const items = textContent.items.filter(item => item.str !== undefined);

            const groupedLines = [];

            for (const item of items) {
                const y = item.transform[5];

                let line = groupedLines.find(group => Math.abs(group.y - y) < 2.5);

                if (!line) {
                    line = {
                        y, items: []
                    };

                    groupedLines.push(line);
                }

                line.items.push(item);
            }

            groupedLines.sort((a, b) => b.y - a.y);

            const pageLines = groupedLines.map(line => {
                line.items.sort((a, b) => a.transform[4] - b.transform[4]);

                return line.items.map(item => item.str).join(" ");
            });

            content += pageLines.join("\n") + "\n";
        }
    } else {
        console.log("[FileOn] Document conversion step: decoding file content.", file.name);
        onProgress?.(20, "Reading file content...");
        const buffer = await file.arrayBuffer();
        content = decodeText(buffer);
        onProgress?.(60, "File content extracted...");
    }

    console.log("[FileOn] Input content:", content.slice(0, 100));

    onProgress?.(70, "Preparing output...");
    if (format === "txt") {
        const blob = new Blob([content], {
            type: "text/plain;charset=utf-8"
        });

        const filename = `${file.name.split(".").slice(0, -1).join(".")}.txt`;

        onProgress?.(90, "Preparing download...");
        downloadFile(blob, filename);
        console.log("[FileOn] Conversion finished:", file.name, "Output:", filename, "MIME type:", blob.type);

        return;
    }

    if (format !== "pdf" && format !== "docx") {
        throw new Error("Unsupported conversion format");
    }

    if (format === "docx") {
        onProgress?.(75, "Generating DOCX...");
        const paragraphs = content.split(/\r\n|\n|\r/).map(line => {
            return new docx.Paragraph({
                children: [
                    new docx.TextRun(line)
                ]
            });
        });

        const document = new docx.Document({
            sections: [
                {
                    children: paragraphs
                }
            ]
        });

        onProgress?.(85, "Building DOCX file...");
        const blob = await docx.Packer.toBlob(document);

        const filename = `${file.name.split(".").slice(0, -1).join(".")}.docx`;

        onProgress?.(90, "Preparing download...");
        downloadFile(blob, filename);
        console.log("[FileOn] Conversion finished:", file.name, "Output:", filename, "MIME type:", blob.type);

        return blob;
    }

    onProgress?.(75, "Generating PDF...");
    const pdfDoc = await PDFLib.PDFDocument.create();

    pdfDoc.registerFontkit(fontkit);

    const fontBytes = await fetch("../../assets/FileOn/fonts/NotoSans-Regular.ttf").then(response => response.arrayBuffer());

    const font = await pdfDoc.embedFont(fontBytes);

    const fontSize = 11;
    const margin = 50;
    const lineHeight = 16;

    let page = pdfDoc.addPage();
    let { width, height } = page.getSize();

    let y = height - margin;

    onProgress?.(80, "Formatting PDF content...");
    const originalLines = content.split("\n");
    const wrappedLines = [];

    for (const line of originalLines) {
        const words = line.split(" ");
        let currentLine = "";

        for (const word of words) {
            const testLine = currentLine ? `${currentLine} ${word}` : word;

            const textWidth = font.widthOfTextAtSize(testLine, fontSize);

            if (textWidth > width - margin * 2 && currentLine) {
                wrappedLines.push(currentLine);
                currentLine = word;
            } else {
                currentLine = testLine;
            }
        }

        wrappedLines.push(currentLine);
    }

    const lines = wrappedLines;

    onProgress?.(85, "Rendering PDF pages...");
    for (const line of lines) {
        if (y < margin) {
            page = pdfDoc.addPage();
            ({ width, height } = page.getSize());
            y = height - margin;
        }

        page.drawText(line, {
            x: margin,
            y,
            size: fontSize,
            font,
            maxWidth: width - margin * 2
        });

        y -= lineHeight;
    }

    onProgress?.(90, "Finalizing PDF...");
    const pdfBytes = await pdfDoc.save();

    const blob = new Blob([pdfBytes], {
        type: "application/pdf"
    });

    const filename = `${file.name.split(".").slice(0, -1).join(".")}.pdf`;

    onProgress?.(95, "Preparing download...");
    downloadFile(blob, filename);
    console.log("[FileOn] Conversion finished:", file.name, "Output:", filename, "MIME type:", blob.type);

    return blob;
}


// what the hell is this thing bruh
const textNamespace = "urn:oasis:names:tc:opendocument:xmlns:text:1.0";

function extractODTText(node) {
    let text = "";

    for (const child of node.childNodes) {
        if (child.nodeType === Node.TEXT_NODE) {
            text += child.textContent;
        } else if (child.nodeType === Node.ELEMENT_NODE) {
            if (child.namespaceURI === textNamespace) {
                if (child.localName === "s") {
                    const count = Number(child.getAttributeNS(textNamespace, "c")) || 1;
                    text += " ".repeat(count);
                } else if (child.localName === "tab") {
                    text += "\t";
                } else if (child.localName === "line-break") {
                    text += "\n";
                } else {
                    text += extractODTText(child);
                }
            } else {
                text += extractODTText(child);
            }
        }
    }

    return text;
}

async function extractODT(file) {
    const archive = await JSZip.loadAsync(await file.arrayBuffer());
    const contentFile = archive.file("content.xml");

    if (!contentFile) {
        throw new Error("Invalid ODT file: content.xml not found.");
    }

    const xmlContent = await contentFile.async("text");
    const parser = new DOMParser();
    const xml = parser.parseFromString(xmlContent, "application/xml");

    if (xml.querySelector("parsererror")) {
        throw new Error("Invalid ODT content.xml.");
    }

    const paragraphs = Array.from(xml.getElementsByTagName("*"))
        .filter(element =>
            element.namespaceURI === textNamespace &&
            (element.localName === "p" || element.localName === "h")
        );

    return paragraphs
        .map(paragraph => extractODTText(paragraph))
        .join("\n");
}