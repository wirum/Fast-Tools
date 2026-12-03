import { downloadFile } from "../script.js";

export async function convertText(file, format) {
    const content = await file.text();

    const blob = new Blob([content], { type: "text/plain" });

    downloadFile(blob, filename);
}