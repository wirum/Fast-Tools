import { getFileType } from "../script.js";
import { showError } from "../utils/errors.js";

export function convertImage(file, format, onProgress, shouldDownload = true) {
    const extension = file.name.split(".").pop().toLowerCase();

    if (extension === "svg" && format === "ico") {
        return conversionSvgToICO(file, onProgress, shouldDownload);
    }

    if (extension === "svg") {
        return conversionSvgToImage(file, format, onProgress, shouldDownload);
    }

    if (format === "ico") {
        return conversionToICO(file, onProgress, shouldDownload);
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
            canvas.toBlob(async blob => {
                if (!blob) {
                    const error = new Error("Falha ao converter a imagem");
                    reject(error);
                    return;
                }

                if (format === "png") {
                    blob = await addPNGMetadata(blob);
                }

                if (format === "jpg" || format === "jpeg") {
                    blob = await addJPEGMetadata(blob);
                }

                if (format === "webp") {
                    blob = await addWebPMetadata(blob);
                }

                const filename = `${file.name.split(".").slice(0, -1).join(".")}.${format}`;

                if (shouldDownload) {
                    onProgress?.(90, "Preparing download...");

                    const link = document.createElement("a");
                    const fileURL = URL.createObjectURL(blob);

                    link.href = fileURL;
                    link.download = filename;

                    document.body.appendChild(link);
                    link.click();
                    link.remove();

                    setTimeout(() => {
                        URL.revokeObjectURL(fileURL);
                    }, 1000);
                }

                resolve({ blob, filename });

            }, mimeType);
        };

        image.onerror = () => {
            URL.revokeObjectURL(imageURL);
            const error = new Error("Falha ao carregar a imagem");
            reject(error);
        };

    });
}


async function addWebPMetadata(blob) {
    const data = new Uint8Array(await blob.arrayBuffer());

    const signature = new TextDecoder().decode(data.slice(0, 4));
    const format = new TextDecoder().decode(data.slice(8, 12));

    if (signature !== "RIFF" || format !== "WEBP") {
        throw new Error("Invalid WebP signature");
    }

    let offset = 12;

    while (offset + 8 <= data.length) {
        const chunkType = new TextDecoder().decode(
            data.slice(offset, offset + 4)
        );

        const chunkSize = (
            data[offset + 4] |
            (data[offset + 5] << 8) |
            (data[offset + 6] << 16) |
            (data[offset + 7] << 24)
        ) >>> 0;

        if (chunkType === "XMP ") {
            throw new Error("WebP already contains XMP metadata");
        }

        offset += 8 + chunkSize + (chunkSize % 2);
    }

    const xmpXML = `
        <x:xmpmeta xmlns:x="adobe:ns:meta/">
            <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
                <rdf:Description
                    rdf:about=""
                    xmlns:xmp="http://ns.adobe.com/xap/1.0/"
                    xmp:CreatorTool="FileOn"/>
            </rdf:RDF>
        </x:xmpmeta>
    `.trim();

    const xmpData = new TextEncoder().encode(xmpXML);

    const chunkHeader = new Uint8Array(8);
    chunkHeader.set(new TextEncoder().encode("XMP "));

    const chunkSize = xmpData.length;

    chunkHeader[4] = chunkSize & 0xFF;
    chunkHeader[5] = (chunkSize >> 8) & 0xFF;
    chunkHeader[6] = (chunkSize >> 16) & 0xFF;
    chunkHeader[7] = (chunkSize >> 24) & 0xFF;

    const padding = chunkSize % 2
        ? new Uint8Array([0])
        : new Uint8Array();

    const chunk = new Uint8Array(
        chunkHeader.length + xmpData.length + padding.length
    );

    chunk.set(chunkHeader);
    chunk.set(xmpData, chunkHeader.length);
    chunk.set(padding, chunkHeader.length + xmpData.length);

    const output = new Uint8Array(data.length + chunk.length);

    output.set(data);
    output.set(chunk, data.length);

    const riffSize = output.length - 8;

    output[4] = riffSize & 0xFF;
    output[5] = (riffSize >> 8) & 0xFF;
    output[6] = (riffSize >> 16) & 0xFF;
    output[7] = (riffSize >> 24) & 0xFF;

    return new Blob([output], { type: "image/webp" });
}


async function addJPEGMetadata(blob) {
    const data = new Uint8Array(await blob.arrayBuffer());

    if (data[0] !== 0xFF || data[1] !== 0xD8) {
        throw new Error("Invalid JPEG signature.");
    }

    const xmpIdentifier = new TextEncoder().encode(
        "http://ns.adobe.com/xap/1.0/\0"
    );

    const xmpXML = `
        <x:xmpmeta xmlns:x="adobe:ns:meta/">
            <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
                <rdf:Description
                    rdf:about=""
                    xmlns:xmp="http://ns.adobe.com/xap/1.0/"
                    xmp:CreatorTool="FileOn"/>
            </rdf:RDF>
        </x:xmpmeta>
    `.trim();

    const xmpData = new TextEncoder().encode(xmpXML);

    const payload = new Uint8Array(xmpIdentifier.length + xmpData.length);

    payload.set(xmpIdentifier);
    payload.set(xmpData, xmpIdentifier.length);

    const segmentLength = payload.length + 2;

    if (segmentLength > 65535) {
        throw new Error("JPEG metadata is too large.");
    }

    const segment = new Uint8Array(payload.length + 4);

    segment[0] = 0xFF;
    segment[1] = 0xE1;
    segment[2] = (segmentLength >> 8) & 0xFF;
    segment[3] = segmentLength & 0xFF;

    segment.set(payload, 4);

    return new Blob([data.slice(0, 2), segment, data.slice(2), { type: "image/jpeg" }]);
}

async function addPNGMetadata(blob) {
    const buffer = await blob.arrayBuffer();
    const data = new Uint8Array(buffer);

    const signature = [137, 80, 78, 71, 13, 10, 26, 10];

    for (let i = 0; i < signature.length; i++) {
        if (data[i] !== signature[i]) {
            throw new Error("Invalid PNG signature.");
        }
    }

    function calculateCRC(bytes) {
        let crc = 0xFFFFFFFF;

        for (const byte of bytes) {
            crc ^= byte;

            for (let j = 0; j < 8; j++) {
                if (crc & 1) {
                    crc = (crc >>> 1) ^ 0xEDB88320;
                } else {
                    crc >>>= 1;
                }
            }
        }

        return (crc ^ 0xFFFFFFFF) >>> 0;
    }

    function createTextChunk(keyword, value) {
        const encoder = new TextEncoder();
        const type = encoder.encode("tEXt");
        const text = encoder.encode(`${keyword}\0${value}`);

        const length = new Uint8Array(4);
        new DataView(length.buffer).setUint32(0, text.length);

        const crcInput = new Uint8Array(type.length + text.length);
        crcInput.set(type);
        crcInput.set(text, type.length);

        const crc = new Uint8Array(4);
        new DataView(crc.buffer).setUint32(0, calculateCRC(crcInput));

        return new Uint8Array([
            ...length,
            ...type,
            ...text,
            ...crc
        ]);
    }

    const metadataChunk = createTextChunk("Software", "FileOn");

    const chunks = [];
    let offset = 8;
    let inserted = false;
    let foundEnd = false;

    while (offset < data.length) {
        if (offset + 12 > data.length) {
            throw new Error("Invalid PNG chunk structure.");
        }

        const view = new DataView(
            data.buffer,
            data.byteOffset + offset,
            data.length - offset
        );

        const length = view.getUint32(0);
        const chunkEnd = offset + 12 + length;

        if (chunkEnd > data.length) {
            throw new Error("Invalid PNG chunk length.");
        }

        const chunkType = String.fromCharCode(
            data[offset + 4],
            data[offset + 5],
            data[offset + 6],
            data[offset + 7]
        );

        if (chunkType === "tEXt" || chunkType === "iTXt") {
            const chunkData = data.slice(offset + 8, offset + 8 + length);
            const keywordEnd = chunkData.indexOf(0);

            if (keywordEnd !== -1) {
                const keyword = new TextDecoder().decode(
                    chunkData.slice(0, keywordEnd)
                );

                if (keyword === "Software") {
                    throw new Error("PNG already contains a Software metadata field.");
                }
            }
        }

        if (chunkType === "IDAT" && !inserted) {
            chunks.push(metadataChunk);
            inserted = true;
        }

        chunks.push(data.slice(offset, chunkEnd));

        offset = chunkEnd;

        if (chunkType === "IEND") {
            foundEnd = true;

            if (offset !== data.length) {
                throw new Error("Unexpected data after PNG IEND chunk.");
            }

            break;
        }
    }

    if (!foundEnd || !inserted) {
        throw new Error("PNG is missing required IDAT or IEND chunks.");
    }

    return new Blob(
        [data.slice(0, 8), ...chunks],
        { type: "image/png" }
    );
}


function getCompressionFormat(file) {
    const extension = file.name.split(".").pop().toLowerCase();

    if (file.type === "image/png" || extension === "png") {
        return { sourceFormat: "png", mimeType: "image/webp", extension: "webp" };
    }

    if (file.type === "image/webp" || extension === "webp") {
        return { sourceFormat: "webp", mimeType: "image/webp", extension: "webp" };
    }

    if (file.type === "image/jpeg" || extension === "jpg" || extension === "jpeg") {
        return { sourceFormat: "jpeg", mimeType: "image/jpeg", extension: "jpg" };
    }

    return { sourceFormat: "other", mimeType: "image/jpeg", extension: "jpg" };
}

function getFileBaseName(filename) {
    const extensionIndex = filename.lastIndexOf(".");
    return extensionIndex > 0 ? filename.slice(0, extensionIndex) : filename;
}

export function compressImage(file, quality = 0.75, onProgress) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        const imageURL = URL.createObjectURL(file);

        const format = getCompressionFormat(file);

        image.onload = () => {
            URL.revokeObjectURL(imageURL);

            try {
                onProgress?.(35, "Preparing image...");

                if (!image.naturalWidth || !image.naturalHeight) {
                    throw new Error("The image has invalid dimensions.");
                }

                const canvas = document.createElement("canvas");
                const context = canvas.getContext("2d");

                if (!context) {
                    throw new Error("Unable to prepare the image for compression.");
                }

                canvas.width = image.naturalWidth;
                canvas.height = image.naturalHeight;

                context.drawImage(image, 0, 0);

                onProgress?.(60, "Compressing image...");

                canvas.toBlob(blob => {
                    try {
                        if (!blob) {
                            throw new Error("Failed to compress image.");
                        }

                        if (blob.type !== format.mimeType) {
                            throw new Error(`This browser cannot generate ${format.mimeType} images.`);
                        }

                        onProgress?.(100, "Compression completed.");

                        const filename = `${getFileBaseName(file.name)}.${format.extension}`;
                        resolve({ blob, filename });
                    } catch (error) {
                        reject(error);
                    }
                }, format.mimeType, quality);

            } catch (error) {
                reject(error);
            }
        };

        image.onerror = () => {
            URL.revokeObjectURL(imageURL);
            reject(new Error("Failed to load image."));
        };

        try {
            onProgress?.(10, "Loading image...");
            image.src = imageURL;
        } catch (error) {
            URL.revokeObjectURL(imageURL);
            reject(error);
        }
    });
}



function conversionSvgToImage(file, format, onProgress, shouldDownload = true) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        const imageURL = URL.createObjectURL(file);

        onProgress?.(10, "Loading SVG...");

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

                if (format === "jpg" || format === "jpeg") {
                    mimeType = "image/jpeg";
                }

                canvas.toBlob(async blob => {
                    URL.revokeObjectURL(imageURL);

                    try {
                        if (!blob) {
                            throw new Error("Error converting SVG");
                        }

                        if (format === "png") {
                            blob = await addPNGMetadata(blob);
                        }

                        if (format === "jpg" || format === "jpeg") {
                            blob = await addJPEGMetadata(blob);
                        }

                        const filename = `${file.name.replace(/\.svg$/i, "")}.${format}`;

                        if (shouldDownload) {
                            onProgress?.(90, "Preparing download...");

                            const downloadURL = URL.createObjectURL(blob);
                            const link = document.createElement("a");

                            link.href = downloadURL;
                            link.download = filename;

                            document.body.appendChild(link);
                            link.click();
                            link.remove();

                            setTimeout(() => {
                                URL.revokeObjectURL(downloadURL);
                            }, 1000);
                        }

                        resolve({ blob, filename });

                    } catch (error) {
                        reject(error);
                    }
                }, mimeType);

            } catch (error) {
                URL.revokeObjectURL(imageURL);
                reject(error);
            }
        };

        image.onerror = () => {
            URL.revokeObjectURL(imageURL);
            const error = new Error("Error loading SVG");
            reject(error);
        };

        image.src = imageURL;
    });
}

function conversionSvgToICO(file, onProgress, shouldDownload = true) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        const imageURL = URL.createObjectURL(file);

        onProgress?.(10, "Loading SVG...");

        image.onload = async () => {
            try {
                onProgress?.(20, "Preparing SVG...");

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

                const filename = `${file.name.replace(/\.svg$/i, "")}.ico`;

                if (shouldDownload) {
                    onProgress?.(90, "Preparing download...");

                    const downloadURL = URL.createObjectURL(icoBlob);
                    const link = document.createElement("a");

                    link.href = downloadURL;
                    link.download = filename;

                    document.body.appendChild(link);
                    link.click();
                    link.remove();

                    setTimeout(() => {
                        URL.revokeObjectURL(downloadURL);
                    }, 1000);
                }

                resolve({ blob: icoBlob, filename });

            } catch (error) {
                reject(error);
            } finally {
                URL.revokeObjectURL(imageURL);
            }
        };

        image.onerror = () => {
            URL.revokeObjectURL(imageURL);
            const error = new Error("Error loading SVG");
            reject(error);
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

    const icoBlob = new Blob(
        [directory, ...imageBuffers],
        { type: "image/x-icon" }
    );
    return icoBlob;
}

function conversionToICO(file, onProgress, shouldDownload = true) {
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

                const filename = `${file.name.split(".").slice(0, -1).join(".")}.ico`;

                if (shouldDownload) {
                    onProgress?.(90, "Preparing download...");
                    const link = document.createElement("a");
                    const fileURL = URL.createObjectURL(icoBlob);

                    link.href = fileURL;
                    link.download = filename;

                    document.body.appendChild(link);
                    link.click();
                    link.remove();

                    setTimeout(() => {
                        URL.revokeObjectURL(fileURL);
                    }, 1000);
                }
                URL.revokeObjectURL(imageURL);
                resolve({ blob: icoBlob, filename });
            } catch (error) {
                URL.revokeObjectURL(imageURL);
                reject(error);
            }
        };

        image.onerror = () => {
            URL.revokeObjectURL(imageURL);
            const error = new Error("Error loading the image");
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
            showError(
                "No image selected",
                "Please select at least one image before compression.",
                "No files were found in the file input."
            );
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

        console.info("[FileOn][INFO] File conversion started:", file.name, "Extension:", extension, "Size:", file.size, "bytes", "Converter: image", "Output format:", outputFormat);
        try {
            await convertImage(file, outputFormat);
            console.info("[FileOn][INFO] File conversion final status:", file.name, "Extension:", extension, "Size:", file.size, "bytes", "Converter: image", "Output format:", outputFormat, "Status: COMPLETED");
        } catch (error) {
            console.error("[FileOn][ERROR] File conversion final status:", file.name, "Extension:", extension, "Size:", file.size, "bytes", "Converter: image", "Output format:", outputFormat, "Status: FAILED", "Error:", error instanceof Error ? error.message : String(error || "Unknown error"));
            throw error;
        }
    });
}

export function setupCompressionTool() {
    const compressButton = document.querySelector(".zip-action");
    const fileInput = document.querySelector(".file-input");
    const qualitySelect = document.querySelector(".compression-quality");
    let selectedFiles = Array.from(fileInput.files);

    const estimateContainer = document.querySelector(".compression-estimate");
    const estimateOriginal = document.querySelector(".estimate-original");
    const estimateOutput = document.querySelector(".estimate-output");
    const estimateReduction = document.querySelector(".estimate-reduction");
    const formatNotice = document.querySelector(".compression-format-notice");

    let previewRequest = 0;
    const compressionCache = new WeakMap();

    function getCompression(file, quality) {
        let cachedByQuality = compressionCache.get(file);

        if (!cachedByQuality) {
            cachedByQuality = new Map();
            compressionCache.set(file, cachedByQuality);
        }

        const qualityKey = String(quality);
        let compression = cachedByQuality.get(qualityKey);

        if (!compression) {
            compression = compressImage(file, quality).catch(error => {
                cachedByQuality.delete(qualityKey);
                throw error;
            });
            cachedByQuality.set(qualityKey, compression);
        }

        return compression;
    }

    async function updateCompressionPreview() {
        const requestId = ++previewRequest;
        const file = selectedFiles[0];

        if (!file) {
            estimateContainer.hidden = true;
            formatNotice.hidden = true;
            return;
        }

        const format = getCompressionFormat(file);

        if (!file.type.startsWith("image/") && format.sourceFormat === "other") {
            estimateContainer.hidden = true;
            formatNotice.hidden = true;
            return;
        }

        estimateContainer.hidden = false;
        formatNotice.hidden = format.sourceFormat !== "png";

        estimateOriginal.textContent = `${(file.size / (1024 * 1024)).toFixed(2)} MB`;

        estimateOutput.textContent = "Calculating...";
        estimateReduction.textContent = "...";

        try {
            const quality = Number(qualitySelect.value);
            const output = await getCompression(file, quality);

            if (requestId !== previewRequest) {
                return;
            }

            const outputSize = output.blob.size;
            const reduction = file.size > 0
                ? Math.round((1 - outputSize / file.size) * 100)
                : null;

            estimateOutput.textContent = `${(outputSize / (1024 * 1024)).toFixed(2)} MB`;
            estimateReduction.textContent = reduction === null
                ? "--"
                : reduction < 0
                    ? `Output grew by ${Math.abs(reduction)}%`
                    : `${reduction}%`;

        } catch (error) {
            if (requestId !== previewRequest) {
                return;
            }

            estimateOutput.textContent = "Unavailable";
            estimateReduction.textContent = "--";

            console.error("[FileOn][ERROR] Compression preview failed:", error);

            showError("Compression Preview Error", "Unable to generate the compression preview for this image.", `File: ${file.name}\nError: ${error instanceof Error ? error.message : String(error || "Unknown error")}`);
        }
    }

    document.addEventListener("fileon:files-selected", event => {
        selectedFiles = event.detail.files;
        updateCompressionPreview();
    });

    qualitySelect.addEventListener("change", () => {
        updateCompressionPreview();
    });

    updateCompressionPreview();

    compressButton.addEventListener("click", async () => {
        const files = selectedFiles;

        if (files.length === 0) {
            showError(
                "No image selected",
                "Please select at least one image before compression.",
                "No uploaded images are available to compress."
            );
            return;
        }

        const quality = Number(qualitySelect.value);

        for (const file of files) {
            try {
                const output = await getCompression(file, quality);
                const link = document.createElement("a");
                const fileURL = URL.createObjectURL(output.blob);

                link.href = fileURL;
                link.download = output.filename;

                document.body.appendChild(link);
                link.click();
                link.remove();

                setTimeout(() => {
                    URL.revokeObjectURL(fileURL);
                }, 1000);
            } catch (error) {
                showError(
                    "Compression Error",
                    error instanceof Error ? error.message : String(error || "Unknown error"),
                    `File: ${file.name}`
                );
            }
        }
    });
}

const currentPage = document.body.dataset.page;

if (currentPage === "images") {
    setupImageConverter();
}