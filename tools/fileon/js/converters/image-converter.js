import { getFileType } from "../script.js";
import { showError } from "../utils/errors.js";

export function convertImage(file, format, onProgress) {
    console.log("[FileOn] File received:", file.name);
    console.log("[FileOn] File extension:", file.name.split(".").pop().toLowerCase());
    console.log("[FileOn] Input content:", "(binary image; text preview unavailable)");
    console.log("[FileOn] Output format:", format);

    const extension = file.name.split(".").pop().toLowerCase();

    if (extension === "svg" && format === "ico") {
        return conversionSvgToICO(file, onProgress);
    }

    if (extension === "svg") {
        return conversionSvgToImage(file, format, onProgress);
    }

    if (format === "ico") {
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

            context.drawImage(image, 0, 0);
            onProgress?.(60, "Generating output...");

            URL.revokeObjectURL(imageURL);

            let mimeType = `image/${format}`;

            if (format === "jpg") {
                mimeType = "image/jpeg";
            }

            canvas.toBlob(blob => {
                if (!blob) {
                    reject(new Error("Falha ao converter a imagem"));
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

                setTimeout(() => {
                    URL.revokeObjectURL(fileURL);
                }, 1000);

                resolve(blob);

            }, mimeType);
        };

        image.onerror = () => {
            URL.revokeObjectURL(imageURL);
            reject(new Error("Falha ao carregar a imagem"));
        };

    });
}

function conversionSvgToICO(file, onProgress) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        const imageURL = URL.createObjectURL(file);

        onProgress?.(10, "Loading SVG...");

        image.onload = async () => {
            try {
                onProgress?.(20, "Preparing SVG...");

                console.log("[FileOn] SVG dimensions:", image.width, image.height);

                const sizes = [16, 24, 32, 40, 48, 64, 128, 256];
                const images = [];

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

                setTimeout(() => {
                    URL.revokeObjectURL(downloadURL);
                }, 1000);

                resolve(icoBlob);

            } catch (error) {
                reject(error);
            } finally {
                URL.revokeObjectURL(imageURL);
            }
        };

        image.onerror = () => {
            URL.revokeObjectURL(imageURL);
            reject(new Error("Error loading SVG"));
        };

        image.src = imageURL;
    });
}

async function buildICO(images, onProgress) {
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

    return new Blob(
        [directory, ...imageBuffers],
        { type: "image/x-icon" }
    );
}

function conversionToICO(file, onProgress) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        const imageURL = URL.createObjectURL(file);

        onProgress?.(10, "Loading image...");
        image.src = imageURL;

        image.onload = async () => {
            try {
                const sizes = [16, 24, 32, 40, 48, 64, 128, 256];
                const images = [];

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
                resolve(icoBlob);

                setTimeout(() => {
                    URL.revokeObjectURL(fileURL);
                }, 1000);

                URL.revokeObjectURL(imageURL);

            } catch (error) {
                URL.revokeObjectURL(imageURL);
                reject(error);
            }
        };

        image.onerror = () => {
            URL.revokeObjectURL(imageURL);
            reject(new Error("Error loading the image"));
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

        await convertImage(file, outputFormat)
    });
}

if (document.body.dataset.page === "images") {
    setupImageConverter();
}

