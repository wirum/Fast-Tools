import { downloadFile } from "../script.js";

export async function convertText(file, format, onProgress, shouldDownload = true) {
    onProgress?.(10, "Reading text file...");
    const content = await file.text();
    onProgress?.(60, "Preparing output...");

    const blob = new Blob([content], { type: "text/plain" });

    const filename = `${file.name.split(".").slice(0, -1).join(".")}.${format}`;

    if (shouldDownload) {
        onProgress?.(90, "Preparing download...");
        downloadFile(blob, filename);
    }

    return { blob, filename };
}

