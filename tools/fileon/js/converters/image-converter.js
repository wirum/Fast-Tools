import { getFileType } from "../script.js";
import { showError } from "../utils/errors.js";

export function convertImage(file, format) {
    console.log("[FileOn] File received:", file.name);
    console.log("[FileOn] File extension:", file.name.split(".").pop().toLowerCase());
    console.log("[FileOn] Input content:", "(binary image; text preview unavailable)");
    console.log("[FileOn] Output format:", format);

    if (format === "ico") {
        return conversionToICO(file);
    }

    return new Promise((resolve, reject) => {
        const image = new Image();
        const imageURL = URL.createObjectURL(file);

        image.src = imageURL;

        image.onload = () => {
            const canvas = document.createElement("canvas");
            const context = canvas.getContext("2d");

            canvas.width = image.width;
            canvas.height = image.height;

            context.drawImage(image, 0, 0);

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

                const link = document.createElement("a");
                const fileURL = URL.createObjectURL(blob);

                link.href = fileURL;
                link.download = `${file.name.split(".").slice(0, -1).join(".")}.${format}`;

                document.body.appendChild(link);
                link.click();
                link.remove();
                console.log("[FileOn] Conversion completed:", link.download);
                resolve(blob);

                setTimeout(() => {
                    URL.revokeObjectURL(fileURL);
                }, 1000);

            }, mimeType);
        };

        image.onerror = () => {
            URL.revokeObjectURL(imageURL);
            reject(new Error("Falha ao carregar a imagem"));
        };

    });
}

function conversionToICO(file) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        const imageURL = URL.createObjectURL(file);

        image.src = imageURL;

        image.onload = async () => {
            try {
                const sizes = [16, 24, 32, 40, 48, 64, 128, 256];
                const images = [];

                for (const size of sizes) {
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

                    imageBuffers.push(imageData);
                    imageOffset += imageData.byteLength;
                }

                const icoBlob = new Blob(
                    [directory, ...imageBuffers],
                    { type: "image/x-icon" }
                );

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

