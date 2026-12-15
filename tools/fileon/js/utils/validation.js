export function validateFile(file, converters, currentPage) {
    const lowerName = file.name.toLowerCase();
    let extension = "";

    if (lowerName.endsWith(".tar.gz")) {
        extension = "tar.gz";
    } else if (lowerName.includes(".")) {
        extension = lowerName.split(".").pop().toLowerCase();
    }

    if (extension === "ico") {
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

    return {
        valid: true,
        extension: extension,
        converter: converter,
        error: null
    };
}
