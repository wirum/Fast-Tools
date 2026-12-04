import {
    downloadFile
} from "../script.js"

export async function convertDocument(file, format) {
    if (format !== "pdf") {
        throw new Error("Unsupported conversion format");
    }

    const content = await file.text();

    const pdfDoc = await PDFLib.PDFDocument.create();

    pdfDoc.registerFontkit(fontkit);

    const fontBytes = await fetch("../../assets/FileOn/fonts/NotoSans-Regular.ttf").then(response => response.arrayBuffer());

    const font = await pdfDoc.embedFont(fontBytes);

    const page = pdfDoc.addPage();
    const { width, height } = page.getSize();

    page.drawText(content, {
        x: 50,
        y: height - 50,
        size: 11,
        font,
        maxWidth: width - 100
    });

    const pdfBytes = await pdfDoc.save();

    const blob = new Blob([pdfBytes], {
        type: "application/pdf"
    });

    const filename = `${file.name.split(".").slice(0, -1).join(".")}.pdf`;

    downloadFile(blob, filename);
}