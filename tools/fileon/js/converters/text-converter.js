import { downloadFile } from "../script.js";

export async function convertText(file, format, onProgress) {
    const extension = file.name.split(".").pop().toLowerCase();
    console.log("[FileOn] Conversion started:", file.name, "Extension:", extension, "MIME type:", file.type || "unknown", "Converter: text", "Output format:", format);
    console.log("[FileOn] Text conversion step: reading input.", file.name);
    onProgress?.(10, "Reading text file...");
    const content = await file.text();
    console.log("[FileOn] Text conversion step: preparing output.", file.name, "Output MIME type: text/plain");
    onProgress?.(60, "Preparing output...");

    console.log("[FileOn] File received:", file.name);
    console.log("[FileOn] File extension:", extension);
    console.log("[FileOn] Input content:", content.slice(0, 100));
    console.log("[FileOn] Output format:", format);

    const blob = new Blob([content], { type: "text/plain" });

    const filename = `${file.name.split(".").slice(0, -1).join(".")}.${format}`;

    onProgress?.(90, "Preparing download...");
    downloadFile(blob, filename);
    console.log("[FileOn] Conversion finished:", file.name, "Output:", filename, "MIME type:", blob.type);

    return blob;
}

