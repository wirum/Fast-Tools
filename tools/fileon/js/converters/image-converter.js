import { getFileType } from "../script.js";
import { showError } from "../utils/errors.js";

export function convertImage(file, format) {
    console.log("[FileOn] File received:", file.name);
    console.log("[FileOn] File extension:", file.name.split(".").pop().toLowerCase());
    console.log("[FileOn] Input content:", "(binary image; text preview unavailable)");
    console.log("[FileOn] Output format:", format);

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

