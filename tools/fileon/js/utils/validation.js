export async function validateFile(file, converters, currentPage) {
    const lowerName = file.name.toLowerCase();
    let extension = "";

    if (lowerName.endsWith(".tar.gz")) {
        extension = "tar.gz";
    } else if (lowerName.includes(".")) {
        extension = lowerName.split(".").pop().toLowerCase();
    }


    console.log("[FileOn] Validation started:", file.name, "MIME type:", file.type || "unknown", "Page:", currentPage);

    const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());

    console.log("[FileOn] File signature:", file.name, Array.from(header, byte => byte.toString(16).padStart(2, "0")).join(" "));

    let detectedFormat = null;

    if (header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4E && header[3] === 0x47) {
        detectedFormat = "png";
    } else if (header[0] === 0xFF && header[1] === 0xD8 && header[2] === 0xFF) {
        detectedFormat = "jpeg";
    } else if (header[0] === 0x52 && header[1] === 0x49 && header[2] === 0x46 && header[3] === 0x46 && header[8] === 0x57 && header[9] === 0x45 && header[10] === 0x42 && header[11] === 0x50) {
        detectedFormat = "webp";
    } else if (header[0] === 0x25 && header[1] === 0x50 && header[2] === 0x44 && header[3] === 0x46) {
        detectedFormat = "pdf";
    } else if (header[0] === 0x50 && header[1] === 0x4B && header[2] === 0x03 && header[3] === 0x04) {
        detectedFormat = "zip";
    } else if (header[0] === 0x1F && header[1] === 0x8B) {
        detectedFormat = "gzip";
    }

    if (detectedFormat === "gzip") {
        try {
            const compressed = new Uint8Array(await file.arrayBuffer());
            const decompressed = fflate.gunzipSync(compressed);

            const tarSignature = new TextDecoder().decode(decompressed.slice(257, 262));

            if (tarSignature === "ustar") {
                detectedFormat = "tar.gz";
            }
        } catch (error) {
            console.warn("[FileOn] GZIP inspection failed:", file.name, error);
        }
    }

    if (detectedFormat === "zip") {
        try {
            const zip = await JSZip.loadAsync(file);
            const files = Object.keys(zip.files);

            if (files.includes("word/document.xml")) {
                detectedFormat = "docx";
            } else if (files.includes("mimetype")) {
                const mimeTypeFile = zip.file("mimetype");

                if (mimeTypeFile) {
                    const mimeType = await mimeTypeFile.async("string");

                    if (mimeType === "application/vnd.oasis.opendocument.text") {
                        detectedFormat = "odt";
                    }
                }
            }
        } catch (error) {
            console.warn("[FileOn] ZIP inspection failed:", file.name, error);
        }
    }

    if (!detectedFormat) {
        const textContent = await file.slice(0, 4096).text();
        const trimmedContent = textContent.trimStart();
        const svgContent = trimmedContent.replace(/^<\?xml.*?\?>\s*/i, "");

        if (/<svg[\s>]/i.test(svgContent)) {
            detectedFormat = "svg";
        } else if (/^<!DOCTYPE html[\s>]/i.test(trimmedContent) || /^<html[\s>]/i.test(trimmedContent)) {
            detectedFormat = "html";
        } else if (/^<\?xml[\s>]/i.test(trimmedContent)) {
            detectedFormat = "xml";
        } else if (/^[{[]/.test(trimmedContent)) {
            try {
                JSON.parse(await file.text());
                detectedFormat = "json";
            } catch (error) {
                console.log("[FileOn] JSON signature check failed:", file.name);
            }
        }
    }

    if (detectedFormat) {
        const equivalentFormats = {
            jpg: "jpeg",
        };

        const expectedFormat = equivalentFormats[extension] || extension;

        if (detectedFormat !== expectedFormat) {
            const error = new Error(`File extension mismatch: expected ${expectedFormat}, detected ${detectedFormat}`);

            console.warn("[FileOn] File extension mismatch:", file.name, "Expected:", expectedFormat, "Detected:", detectedFormat);

            return {
                valid: false,
                file: file,
                extension: extension,
                error: {
                    title: "File extension mismatch",
                    message: error.message,
                    details: `File received: ${file.name}`
                }
            };
        }

    }

    console.log("[FileOn] Detected format:", file.name, detectedFormat || "unknown");

    console.log("[FileOn] Extension comparison:", {
        file: file.name,
        extension: extension,
        detectedFormat: detectedFormat,
        matches: detectedFormat === extension ||
            (extension === "jpg" && detectedFormat === "jpeg")
    });

    if (extension === "ico") {
        console.warn("[FileOn] File rejected:", file.name, "Extension:", extension, "MIME type:", file.type || "unknown", "Reason: ICO is supported only as an output format.");
        return {
            valid: false,
            extension: extension,
            converter: null,
            error: {
                title: "Hold on there!",
                message: "The ICO format is not supported for conversion. Only for output.",
                details: `File received: ${file.name}`
            }
        };
    }

    let converter = null;

    if (currentPage === "texts") {
        converter = converters.find(item => item.id === "text");
    } else if (currentPage === "documents") {
        converter = converters.find(item => item.id === "document");
    } else if (currentPage === "data") {
        converter = converters.find(item => item.id === "data");
    } else if (currentPage === "images") {
        converter = converters.find(item => item.id === "image");
    } else if (currentPage === "compresseds") {
        converter = converters.find(item => item.id === "compresseds");
    } else {
        converter = converters.find(item => item.formats.includes(extension));
    }

    if (!converter) {
        console.warn("[FileOn] File rejected:", file.name, "Extension:", extension || "unknown", "MIME type:", file.type || "unknown", "Reason: no matching converter.");
        return {
            valid: false,
            extension: extension,
            converter: null,
            error: {
                title: "Invalid file format",
                message: "No converter found for this file format.",
                details: `File received: ${file.name}`
            }
        };
    }

    if (!converter.formats.includes(extension)) {
        let converterName = "FileOn";

        if (currentPage !== "index") {
            converterName = converter.name.toLowerCase();
        }

        console.warn("[FileOn] File rejected:", file.name, "Extension:", extension || "unknown", "MIME type:", file.type || "unknown", "Converter:", converter.id, "Reason: unsupported by selected converter.");
        return {
            valid: false,
            extension: extension,
            converter: converter,
            error: {
                title: "Invalid file type",
                message: `This file is not supported by ${converterName}.`,
                details: `File received: ${file.name}`
            }
        };
    }

    console.log("[FileOn] Validation completed:", file.name, "Extension:", extension, "MIME type:", file.type || "unknown", "Converter:", converter.id);
    return {
        valid: true,
        extension: extension,
        converter: converter,
        error: null
    };
}
