import { downloadFile } from "../script.js";

export async function convertText(file, format) {
    const content = await file.text();

    console.log("[FileOn] File received:", file.name);
    console.log("[FileOn] File extension:", file.name.split(".").pop().toLowerCase());
    console.log("[FileOn] Input content:", content.slice(0, 100));
    console.log("[FileOn] Output format:", format);

    const blob = new Blob([content], { type: "text/plain" });

    const filename = `${file.name.split(".").slice(0, -1).join(".")}.${format}`;

    downloadFile(blob, filename);
}

