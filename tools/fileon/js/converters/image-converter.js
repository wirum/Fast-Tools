import { getFileType } from "../script.js";
import { showError } from "../utils/errors.js";

export function convertImage(file, format, onProgress) {
    const extension = file.name.split(".").pop().toLowerCase();
    console.log("[FileOn] Conversion started:", file.name, "Extension:", extension, "MIME type:", file.type || "unknown", "Converter: image", "Output format:", format);
    console.log("[FileOn] File received:", file.name);
    console.log("[FileOn] File extension:", extension);
    console.log("[FileOn] Input content:", "(binary image; text preview unavailable)");
    console.log("[FileOn] Output format:", format);

    if (extension === "svg" && format === "ico") {
        console.log("[FileOn] SVG to ICO conversion selected:", file.name, "Output MIME type: image/x-icon");
        return conversionSvgToICO(file, onProgress);
    }

    if (extension === "svg") {
        console.log("[FileOn] SVG rasterization selected:", file.name, "Output format:", format);
        return conversionSvgToImage(file, format, onProgress);
    }

    if (format === "ico") {
        console.log("[FileOn] ICO conversion selected:", file.name, "Output MIME type: image/x-icon");
        return conversionToICO(file, onProgress);
    }

    return new Promise((resolve, reject) => {
        const image = new Image();
        const imageURL = URL.createObjectURL(file);

        onProgress?.(10, "Loading image...");
        image.src = imageURL;

        image.onload = () => {
            onProgress?.(35, "Preparing image...");
            const canvas = document.createElement("canvas");
            const context = canvas.getContext("2d");

            canvas.width = image.width;
            canvas.height = image.height;

            console.log("[FileOn] Image conversion step: drawing source to canvas.", file.name, "Dimensions:", image.width, "x", image.height);
            context.drawImage(image, 0, 0);
            onProgress?.(60, "Generating output...");

            URL.revokeObjectURL(imageURL);

            let mimeType = `image/${format}`;

            if (format === "jpg") {
                mimeType = "image/jpeg";
            }
            console.log("[FileOn] Image conversion step: encoding output.", file.name, "Output MIME type:", mimeType);

            canvas.toBlob(blob => {
                if (!blob) {
                    const error = new Error("Falha ao converter a imagem");
                    console.error("[FileOn] Image conversion failed:", file.name, "Output format:", format, "Error:", error);
                    reject(error);
                    return;
                }
                onProgress?.(90, "Preparing download...");

                const link = document.createElement("a");
                const fileURL = URL.createObjectURL(blob);

                link.href = fileURL;
                link.download = `${file.name.split(".").slice(0, -1).join(".")}.${format}`;

                document.body.appendChild(link);
                link.click();
                link.remove();
                console.log("[FileOn] Conversion finished:", file.name, "Output:", link.download, "MIME type:", blob.type);

                setTimeout(() => {
                    URL.revokeObjectURL(fileURL);
                }, 1000);

                resolve(blob);

            }, mimeType);
        };

        image.onerror = () => {
            URL.revokeObjectURL(imageURL);
            const error = new Error("Falha ao carregar a imagem");
            console.error("[FileOn] Image loading failed:", file.name, "MIME type:", file.type || "unknown", "Error:", error);
            reject(error);
        };

    });
}

function conversionSvgToImage(file, format, onProgress) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        const imageURL = URL.createObjectURL(file);

        onProgress?.(10, "Loading SVG...");
        console.log("[FileOn] SVG conversion step: loading SVG.", file.name);

        image.onload = () => {
            try {
                onProgress?.(20, "Preparing SVG...");

                const canvas = document.createElement("canvas");
                const context = canvas.getContext("2d");

                canvas.width = image.width;
                canvas.height = image.height;

                context.drawImage(image, 0, 0);

                onProgress?.(60, "Generating output...");

                let mimeType = `image/${format}`;

                if (format === "jpg") {
                    mimeType = "image/jpeg";
                }
                console.log("[FileOn] SVG conversion step: rasterizing SVG.", file.name, "Dimensions:", image.width, "x", image.height, "Output MIME type:", mimeType);

                canvas.toBlob(blob => {
                    URL.revokeObjectURL(imageURL);

                    if (!blob) {
                        const error = new Error("Error converting SVG");
                        console.error("[FileOn] SVG conversion failed:", file.name, "Output format:", format, "Error:", error);
                        reject(error);
                    }

                    onProgress?.(90, "Preparing download...");

                    const downloadURL = URL.createObjectURL(blob);
                    const link = document.createElement("a");

                    link.href = downloadURL;
                    link.download = `${file.name.replace(/\.svg$/i, "")}.${format}`;

                    document.body.appendChild(link);
                    link.click();
                    link.remove();
                    console.log("[FileOn] SVG conversion finished:", file.name, "Output:", link.download, "MIME type:", blob.type);

                    setTimeout(() => {
                        URL.revokeObjectURL(downloadURL);
                    }, 1000);

                    resolve(blob);
                }, mimeType);
            } catch (error) {
                URL.revokeObjectURL(imageURL);
                console.error("[FileOn] SVG conversion failed:", file.name, "Output format:", format, "Error:", error);
                reject(error);
            }
        };

        image.onerror = () => {
            URL.revokeObjectURL(imageURL);
            const error = new Error("Error loading SVG");
            console.error("[FileOn] SVG loading failed:", file.name, "MIME type:", file.type || "unknown", "Error:", error);
            reject(error);
        };

        image.src = imageURL;
    });
}

function conversionSvgToICO(file, onProgress) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        const imageURL = URL.createObjectURL(file);

        onProgress?.(10, "Loading SVG...");
        console.log("[FileOn] SVG-to-ICO step: loading SVG and preparing icon sizes.", file.name, "Output MIME type: image/x-icon");

        image.onload = async () => {
            try {
                onProgress?.(20, "Preparing SVG...");

                console.log("[FileOn] SVG dimensions:", image.width, image.height);

                const sizes = [16, 24, 32, 40, 48, 64, 128, 256];
                const images = [];
                console.log("[FileOn] SVG-to-ICO step: rendering icon images.", file.name, "Sizes:", sizes.join(", "));

                for (let i = 0; i < sizes.length; i++) {
                    const size = sizes[i];

                    const canvas = document.createElement("canvas");
                    canvas.width = size;
                    canvas.height = size;

                    const context = canvas.getContext("2d");

                    const scale = Math.min(
                        size / image.width,
                        size / image.height
                    );

                    const width = image.width * scale;
                    const height = image.height * scale;

                    const x = (size - width) / 2;
                    const y = (size - height) / 2;

                    context.drawImage(image, x, y, width, height);

                    onProgress?.(
                        20 + ((i + 1) / sizes.length) * 40,
                        `Rendering SVG ${i + 1} of ${sizes.length}...`
                    );

                    const blob = await new Promise(resolve => {
                        canvas.toBlob(resolve, "image/png");
                    });

                    if (!blob) {
                        throw new Error("Error rendering SVG");
                    }

                    images.push({ size, blob });
                }

                const icoBlob = await buildICO(images, onProgress);

                onProgress?.(90, "Preparing download...");

                const downloadURL = URL.createObjectURL(icoBlob);
                const link = document.createElement("a");

                link.href = downloadURL;
                link.download = `${file.name.replace(/\.svg$/i, "")}.ico`;

                document.body.appendChild(link);
                link.click();
                link.remove();
                console.log("[FileOn] SVG-to-ICO conversion finished:", file.name, "Output:", link.download, "MIME type:", icoBlob.type);

                setTimeout(() => {
                    URL.revokeObjectURL(downloadURL);
                }, 1000);

                resolve(icoBlob);

            } catch (error) {
                console.error("[FileOn] SVG-to-ICO conversion failed:", file.name, "Output format: ico", "Error:", error);
                reject(error);
            } finally {
                URL.revokeObjectURL(imageURL);
            }
        };

        image.onerror = () => {
            URL.revokeObjectURL(imageURL);
            const error = new Error("Error loading SVG");
            console.error("[FileOn] SVG-to-ICO loading failed:", file.name, "MIME type:", file.type || "unknown", "Error:", error);
            reject(error);
        };

        image.src = imageURL;
    });
}

async function buildICO(images, onProgress) {
    console.log("[FileOn] ICO assembly started:", images.length, "image(s).");
    if (images.length === 0 || images.length > 256) {
        throw new Error("Invalid number of images for ICO file");
    }
    const headerSize = 6 + (images.length * 16);
    let imageOffset = headerSize;

    const directory = new ArrayBuffer(headerSize);
    const directoryView = new DataView(directory);

    directoryView.setUint16(0, 0, true);
    directoryView.setUint16(2, 1, true);
    directoryView.setUint16(4, images.length, true);

    const imageBuffers = [];

    for (let i = 0; i < images.length; i++) {
        const imageData = await images[i].blob.arrayBuffer();
        if (imageData.byteLength === 0) {
            throw new Error("Invalid image data");
        }
        const size = images[i].size;

        const entryOffset = 6 + (i * 16);

        directoryView.setUint8(entryOffset, size === 256 ? 0 : size);
        directoryView.setUint8(entryOffset + 1, size === 256 ? 0 : size);
        directoryView.setUint8(entryOffset + 2, 0);
        directoryView.setUint8(entryOffset + 3, 0);
        directoryView.setUint16(entryOffset + 4, 1, true);
        directoryView.setUint16(entryOffset + 6, 32, true);
        directoryView.setUint32(entryOffset + 8, imageData.byteLength, true);
        directoryView.setUint32(entryOffset + 12, imageOffset, true);
        // why so many..

        imageBuffers.push(imageData);
        imageOffset += imageData.byteLength;
        onProgress?.(60 + ((i + 1) / images.length) * 25, `Building ICO file ${i + 1} of ${images.length}...`);
    }

    const icoBlob = new Blob(
        [directory, ...imageBuffers],
        { type: "image/x-icon" }
    );
    console.log("[FileOn] ICO assembly finished:", images.length, "image(s), MIME type:", icoBlob.type);
    return icoBlob;
}

function conversionToICO(file, onProgress) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        const imageURL = URL.createObjectURL(file);

        console.log("[FileOn] Image-to-ICO step: loading source image and preparing icon sizes.", file.name, "Output MIME type: image/x-icon");
        onProgress?.(10, "Loading image...");
        image.src = imageURL;

        image.onload = async () => {
            try {
                const sizes = [16, 24, 32, 40, 48, 64, 128, 256];
                const images = [];

                console.log("[FileOn] Image-to-ICO step: rendering icon images.", file.name, "Sizes:", sizes.join(", "));
                onProgress?.(20, "Preparing ICO images...");
                for (let i = 0; i < sizes.length; i++) {
                    const size = sizes[i];
                    const canvas = document.createElement("canvas");
                    const context = canvas.getContext("2d");

                    canvas.width = size;
                    canvas.height = size;

                    context.drawImage(image, 0, 0, size, size);

                    const blob = await new Promise(resolve => {
                        canvas.toBlob(resolve, "image/png");
                    });

                    if (!blob) {
                        throw new Error("Error converting the image");
                    }

                    images.push({
                        size,
                        blob
                    });
                    onProgress?.(20 + ((i + 1) / sizes.length) * 40, `Generating ICO image ${i + 1} of ${sizes.length}...`);
                }

                const icoBlob = await buildICO(images, onProgress);

                onProgress?.(90, "Preparing download...");
                const link = document.createElement("a");
                const fileURL = URL.createObjectURL(icoBlob);

                link.href = fileURL;
                link.download = `${file.name.split(".").slice(0, -1).join(".")}.ico`;

                document.body.appendChild(link);
                link.click();
                link.remove();

                console.log("[FileOn] Conversion completed:", link.download);
                console.log("[FileOn] Image-to-ICO conversion finished:", file.name, "Output:", link.download, "MIME type:", icoBlob.type);
                resolve(icoBlob);

                setTimeout(() => {
                    URL.revokeObjectURL(fileURL);
                }, 1000);

                URL.revokeObjectURL(imageURL);

            } catch (error) {
                URL.revokeObjectURL(imageURL);
                console.error("[FileOn] Image-to-ICO conversion failed:", file.name, "Output format: ico", "Error:", error);
                reject(error);
            }
        };

        image.onerror = () => {
            URL.revokeObjectURL(imageURL);
            const error = new Error("Error loading the image");
            console.error("[FileOn] Image-to-ICO loading failed:", file.name, "MIME type:", file.type || "unknown", "Error:", error);
            reject(error);
        };
    });
}

function setupImageConverter() {
    const convertButton = document.querySelector(".convert-files");

    convertButton.addEventListener("click", async () => {
        const fileInput = document.querySelector(".file-input");
        const files = fileInput.files;

        if (files.length === 0) {
            alert("Please select an image file.");
            return;
        }

        const file = files[0];
        const extension = file.name.split(".").pop().toLowerCase();
        const extensionType = getFileType(extension);

        if (extensionType !== "image") {
            showError(
                "Invalid file type",
                "This file is not supported by the image converter.",
                `File received: ${file.name}`
            );

            return;
        }

        const outputFormat = document.querySelector(".output-format").value;

        console.log("[FileOn] Standalone image conversion started:", file.name, "Extension:", extension, "MIME type:", file.type || "unknown", "Output format:", outputFormat);
        try {
            await convertImage(file, outputFormat);
            console.log("[FileOn] Standalone image conversion finished:", file.name, "Output format:", outputFormat);
        } catch (error) {
            console.error("[FileOn] Standalone image conversion failed:", file.name, "Extension:", extension, "MIME type:", file.type || "unknown", "Output format:", outputFormat, "Error:", error);
            throw error;
        }
    });
}

if (document.body.dataset.page === "images") {
    setupImageConverter();
}

