import {
    downloadFile
} from "../script.js";

import {
    decodeText
} from "../utils/text-decoder.js";

export async function convertDocument(file, format) {

    let content;

    if (file.name.endsWith(".docx")) {
        const result = await mammoth.extractRawText({
            arrayBuffer: await file.arrayBuffer()
        });

        content = result.value;
    } else {
        const buffer = await file.arrayBuffer();
        content = decodeText(buffer);
    }

    if (format == "docx" && file.name.toLowerCase().endsWith(".pdf")) {
        const buffer = await file.arrayBuffer();

        const pdf = await pdfjsLib.getDocument({
            data: buffer
        }).promise;

        let content = "";

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContext();

            const lines = textContent.items.filter(item => item.str !== undefined).map(item => item.str);

            content += lines.join(" ") + "\n";
        }

        const paragraphs = content.split("\n").map(line => {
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
        const blob = await docx.Packer.toBlob(document);

        const filename = `${file.name.split(".").slice(0, -1).join(".")}.docx`;

        downloadFile(blob, filename);
    }


    if (format === "txt") {

        const blob = new Blob([content], {
            type: "text/plain;charset=utf-8"
        });

        const filename = `${file.name.split(".").slice(0, -1).join(".")}.txt`;

        downloadFile(blob, filename);

        return;
    }

    if (format !== "pdf" && format !== "docx") {
        throw new Error("Unsupported conversion format");
    }

    if (format === "docx") {
        const paragraphs = content.split(/\r\n|\n|\r/).map(line => { //all types of line breaks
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

        const blob = await docx.Packer.toBlob(document);

        const filename = `${file.name.split(".").slice(0, -1).join(".")}.docx`;

        downloadFile(blob, filename);

        return;
    }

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

    const pdfBytes = await pdfDoc.save();

    const blob = new Blob([pdfBytes], {
        type: "application/pdf"
    });

    const filename = `${file.name.split(".").slice(0, -1).join(".")}.pdf`;

    downloadFile(blob, filename);
}