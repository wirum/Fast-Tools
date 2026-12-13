import { downloadFile } from "../script.js";

export async function convertText(file, format, onProgress) {
    onProgress?.(10, "Reading text file...");
    const content = await file.text();
    onProgress?.(60, "Preparing output...");

    console.log("[FileOn] File received:", file.name);
    console.log("[FileOn] File extension:", file.name.split(".").pop().toLowerCase());
    console.log("[FileOn] Input content:", content.slice(0, 100));
    console.log("[FileOn] Output format:", format);

    const blob = new Blob([content], { type: "text/plain" });

    const filename = `${file.name.split(".").slice(0, -1).join(".")}.${format}`;

    onProgress?.(90, "Preparing download...");
    downloadFile(blob, filename);
}

