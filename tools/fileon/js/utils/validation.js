export function validateFile(file, converters, currentPage) {
    const lowerName = file.name.toLowerCase();
    let extension = "";

    console.log("[FileOn] Validation started:", file.name, "MIME type:", file.type || "unknown", "Page:", currentPage);

    if (lowerName.endsWith(".tar.gz")) {
        extension = "tar.gz";
    } else if (lowerName.includes(".")) {
        extension = lowerName.split(".").pop().toLowerCase();
    }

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
