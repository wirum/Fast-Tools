import { showError } from "./utils/errors.js";
import { QueueManager } from "./utils/queue-manager.js";

export function renderConverters(converters, currentPage) {
    const conversionList = document.querySelector(".conversion-list");
    converters.forEach(converter => {
        const button = document.createElement("button");

        button.classList.add("conversion-item");
        button.dataset.converter = converter.id;

        button.addEventListener("click", () => {
            if (currentPage) {
                window.location.href = `../${converter.path}`;
            } else {
                window.location.href = converter.path;
            }
        });

        button.innerHTML = `
                    <span class="material-symbols-outlined">
                        ${converter.icon}
                    </span>
                    ${converter.name}
                `;

        conversionList.appendChild(button);
    });
}

export function setupDropdown() {
    const dropdownHeader = document.querySelector(".dropdown-header");
    const dropdownContent = document.querySelector(".dropdown-content");

    dropdownContent.classList.add("open");
    dropdownHeader.setAttribute("aria-expanded", "true");

    dropdownHeader.addEventListener("click", () => {
        const isOpen = dropdownHeader.getAttribute("aria-expanded") === "true";

        dropdownContent.classList.toggle("open");
        dropdownHeader.setAttribute("aria-expanded", String(!isOpen));
    });
}

export function setupFileUpload(converters) {
    const selectFiles = document.querySelector(".select-files");
    const fileInput = document.querySelector(".file-input");
    const fileUpload = document.querySelector(".file-upload");
    const fileList = document.querySelector(".file-list");
    const startBatchButton = document.createElement("button");

    startBatchButton.classList.add("start-batch");
    startBatchButton.textContent = "Start Batch";
    startBatchButton.hidden = true;

    const returnPanel = document.querySelector(".return-panel");
    const returnHome = document.querySelector(".return-home");

    const fileTemplate = document.querySelector("#file-template");

    const converterHeader = document.querySelector(".converter-header");

    const queueManager = new QueueManager();

    function addToQueue(file, converter, format, fileInfo, button) {
        queueManager.addFiles([{
            file: file,
            converter: converter,
            format: format,
            fileInfo: fileInfo,
            button: button
        }]);

        console.log("[FileOn] Conversion added to queue:", file.name, format);
    }

    async function startBatch() {
        await queueManager.processQueue(async (item, onProgress) => {
            await item.converter.convert(
                item.file,
                item.format,
                onProgress
            );
        });
        returnPanel.hidden = false;
    }

    startBatchButton.addEventListener("click", startBatch);

    queueManager.onUpdate = (queue) => {
        queue.forEach(item => {
            const fileProgress = item.fileInfo.querySelector(".file-progress");
            const progressStatus = item.fileInfo.querySelector(".progress-status");
            const progressBar = item.fileInfo.querySelector(".progress-bar");

            fileProgress.hidden = false;
            progressBar.value = item.progress;
            progressStatus.textContent = item.message || "Waiting...";

            if (!item.button) {
                return;
            }

            if (item.status === "processing") {
                item.button.textContent = "Converting...";
                item.button.disabled = true;
            }

            if (item.status === "completed") {
                item.button.textContent = "Completed";
                item.button.disabled = true;
            }

            if (item.status === "failed") {
                item.button.textContent = "Failed";
                item.button.disabled = false;
            }
        });
    };

    function getFileExtension(file) {
        const lowerName = file.name.toLowerCase();

        if (lowerName.endsWith(".tar.gz")) {
            return "tar.gz";
        }

        if (!lowerName.includes(".")) {
            return "";
        }

        return lowerName.split(".").pop();
    }

    function formatSize(bytes) {
        if (bytes < 1024) {
            return `${bytes} B`;
        }

        if (bytes < 1024 ** 2) {
            return `${(bytes / 1024).toFixed(2)} KB`;
        }

        if (bytes < 1024 ** 3) {
            return `${(bytes / (1024 ** 2)).toFixed(2)} MB`;
        }

        return `${(bytes / (1024 ** 3)).toFixed(2)} GB`;
    }

    function handleFiles(files) {
        const selectedFiles = Array.from(files);

        if (selectedFiles.length === 0) {
            return;
        }

        const unsupportedICO = selectedFiles.find(file => {
            return getFileExtension(file) === "ico";
        });

        if (unsupportedICO) {
            showError(
                "Hold on there!",
                "The ICO format is not supported for conversion. Only for output.",
                `File received: ${unsupportedICO.name}`
            );

            return;
        }

        const unsupportedFile = selectedFiles.find(file => {
            const extension = getFileExtension(file);

            return !converters.some(converter => converter.formats.includes(extension));
        });

        if (unsupportedFile) {
            showError(
                "Invalid file type",
                "This file is not supported by FileOn yet.",
                `File received: ${unsupportedFile.name}`
            );
            return;
        }

        if (document.body.dataset.page === "compresseds") {
            const archiveConverter = converters.find(converter => converter.id === "compresseds");

            const unsupportedFile = selectedFiles.find(file => {
                const lowerName = file.name.toLowerCase();

                let extension = lowerName.split(".").pop();

                if (lowerName.endsWith(".tar.gz")) {
                    extension = "tar.gz";
                }

                return !archiveConverter.formats.includes(extension);
            });

            if (unsupportedFile) {
                showError(
                    "Invalid file type",
                    "This file is not supported by the archive converter.",
                    `File received: ${unsupportedFile.name}`
                );
                return;
            }
        }

        if (document.body.dataset.page === "images") {
            const imageConverter = converters.find(converter => converter.id === "image");

            if (!imageConverter) {
                throw new Error("Image converter configuration is missing.");
            }

            const unsupportedFile = selectedFiles.find(file => {
                const extension = file.name.includes(".") ? file.name.split(".").pop().toLowerCase() : "";
                return !imageConverter.formats.includes(extension);
            });

            if (unsupportedFile) {
                showError(
                    "Invalid file type",
                    "This file is not supported by the image converter.",
                    `File received: ${unsupportedFile.name}`
                );
                return;
            }
        }

        if (document.body.dataset.page === "data") {
            const dataConverter = converters.find(converter => converter.id === "data");

            if (!dataConverter) {
                throw new Error("Data converter configuration is missing.");
            }

            const unsupportedFile = selectedFiles.find(file => {
                const extension = file.name.includes(".") ? file.name.split(".").pop().toLowerCase() : "";
                return !dataConverter.formats.includes(extension);
            });

            if (unsupportedFile) {
                showError(
                    "Invalid file type",
                    "This file is not supported by the data converter.",
                    `File received: ${unsupportedFile.name}`
                );

                return;
            }
        }

        if (document.body.dataset.page === "documents") {
            const documentConverter = converters.find(converter => converter.id === "document");

            if (!documentConverter) {
                throw new Error("Document converter configuration is missing.");
            }

            const unsupportedFile = selectedFiles.find(file => {
                const extension = file.name.includes(".") ? file.name.split(".").pop().toLowerCase() : "";
                return !documentConverter.formats.includes(extension);
            });

            if (unsupportedFile) {
                showError(
                    "Invalid file type",
                    "This file is not supported by the document converter.",
                    `File received: ${unsupportedFile.name}`
                );
                return;
            }
        }

        if (document.body.dataset.page === "texts") {
            const textConverter = converters.find(converter => converter.id === "text");

            if (!textConverter) {
                throw new Error("Text converter configuration is missing.");
            }

            const unsupportedFile = selectedFiles.find(file => {
                const extension = file.name.includes(".") ? file.name.split(".").pop().toLowerCase() : "";
                return !textConverter.formats.includes(extension);
            });

            if (unsupportedFile) {
                showError(
                    "Invalid file type",
                    "This file is not supported by the text converter.",
                    `File received: ${unsupportedFile.name}`
                );
                return;
            }
        }


        fileList.innerHTML = "";

        selectedFiles.forEach(file => {
            const lowerName = file.name.toLowerCase();
            let extension = lowerName.includes(".") ? lowerName.split(".").pop() : "";

            if (lowerName.endsWith(".tar.gz")) {
                extension = "tar.gz";
            }

            let converter;

            if (document.body.dataset.page === "texts") {
                converter = converters.find(converter => converter.id === "text");
            } else if (document.body.dataset.page === "documents") {
                converter = converters.find(converter => converter.id === "document");
            } else if (document.body.dataset.page === "data") {
                converter = converters.find(converter => converter.id === "data");
            } else if (document.body.dataset.page === "images") {
                converter = converters.find(converter => converter.id === "image");
            } else {
                converter = converters.find(converter => converter.formats.includes(extension));
            }

            console.log("[FileOn] File received:", file.name);
            console.log("[FileOn] File extension:", extension);
            console.log("[FileOn] Converter selected:", converter ? converter.id : "none");

            const fileInfo = fileTemplate.content.cloneNode(true).querySelector(".file-info");

            const fileActions = fileInfo.querySelector(".file-actions");

            const filePreview = fileInfo.querySelector(".file-preview");

            if (file.type.startsWith("image/")) {

                const previewImage = document.createElement("img");
                const fileIcon = document.createElement("span");
                const fileType = document.createElement("span");
                const fileLabel = document.createElement("div");

                previewImage.src = URL.createObjectURL(file);
                previewImage.alt = file.name;

                fileIcon.className = "material-symbols-outlined";
                fileIcon.textContent = converter.icon;

                fileType.className = "file-type";
                fileType.textContent = "IMAGE";

                fileLabel.className = "file-preview-label";
                fileLabel.append(fileIcon, fileType);

                filePreview.append(previewImage, fileLabel);
            } else {
                const fileIcon = document.createElement("span");
                const fileType = document.createElement("span");

                fileIcon.className = "material-symbols-outlined";

                fileType.className = "file-type";

                if (converter) {
                    fileIcon.textContent = converter.icon;
                    if (converter.id === "compresseds") {
                        fileType.textContent = "ARCHIVE";
                    } else {
                        fileType.textContent = converter.name.replace(" Converter", "").toUpperCase();
                    }
                } else {
                    fileIcon.textContent = "insert_drive_file";
                    fileType.textContent = "FILE";
                }

                filePreview.append(fileIcon, fileType);
            }

            if (converter && converter.convert) {
                converter.conversions.forEach(format => {
                    if (format === extension) {
                        return;
                    }

                    const button = document.createElement("button");

                    button.classList.add("file-action");
                    button.textContent = `Convert to ${format.toUpperCase()}`;
                    fileActions.appendChild(button);

                    button.addEventListener("click", async () => {
                        if (selectedFiles.length >= 2) {
                            addToQueue(file, converter, format, fileInfo, button);

                            button.disabled = true;
                            button.textContent = "Added to queue";

                            startBatchButton.hidden = queueManager.queue.length < 2;
                            return
                        }
                        button.disabled = true;
                        button.textContent = "Converting...";

                        const fileProgress = fileInfo.querySelector(".file-progress");
                        console.log(fileInfo.innerHTML);
                        const progressStatus = fileInfo.querySelector(".progress-status");
                        const progressBar = fileInfo.querySelector(".progress-bar");

                        fileProgress.hidden = false;
                        progressStatus.textContent = `Converting ${extension.toUpperCase()} to ${format.toUpperCase()}...`;
                        progressBar.value = 0;

                        console.log("[FileOn] Conversion selected:", format);

                        await new Promise(resolve => setTimeout(resolve, 500));

                        try {
                            console.log("[FileOn] Conversion started");

                            await converter.convert(file, format, (progress, status) => {
                                progressBar.value = progress;
                                progressStatus.textContent = status;
                            });

                            console.log("[FileOn] Conversion finished");
                            progressStatus.textContent = `Conversion to ${format.toUpperCase()} completed!`;
                            progressBar.value = 100;
                            returnPanel.hidden = false;
                        } catch (error) {
                            progressStatus.textContent = `Conversion failed: ${error.message}`;
                            showError(
                                "Conversion failed",
                                "An error occurred while converting this file.",
                                error.message
                            );
                        } finally {
                            button.disabled = false;
                            button.textContent = `Convert to ${format.toUpperCase()}`;
                        }
                    });

                });
            }

            fileInfo.querySelector(".file-name").textContent = file.name;
            fileInfo.querySelector(".file-format").textContent = extension;
            fileInfo.querySelector(".file-size").textContent = formatSize(file.size);
            fileInfo.querySelector(".file-mime").textContent = file.type || "Unknown";
            fileInfo.querySelector(".file-date").textContent = new Date(file.lastModified).toLocaleString("en-US");

            if (converter && converter.id === "image" && extension === "svg") {
                const note = document.createElement("p");
                const icon = document.createElement("span");
                const message = document.createElement("span");

                note.classList.add("experimental-conversion-note");
                note.setAttribute("role", "note");
                icon.className = "material-symbols-outlined";
                icon.setAttribute("aria-hidden", "true");
                icon.textContent = "science";
                message.textContent = "Experimental: SVG to ICO conversion may have limited compatibility with some SVG files.";

                note.append(icon, message);
                fileInfo.querySelector(".file-date").parentElement.after(note);
            }

            fileList.appendChild(fileInfo);
        });

        fileList.appendChild(startBatchButton);


        fileUpload.classList.add("fade-out");
        converterHeader.classList.add("fade-out");

        setTimeout(() => {
            fileUpload.hidden = true;
            fileList.hidden = false;
            returnPanel.hidden = true;

            requestAnimationFrame(() => {
                fileList.classList.add("fade-in");
            });
        }, 300);
    }

    selectFiles.addEventListener("click", () => {
        fileInput.click();
    });

    fileInput.addEventListener("change", () => {
        handleFiles(fileInput.files);
    });

    fileUpload.addEventListener("dragover", event => {
        event.preventDefault();
        fileUpload.classList.add("drag-over");
    });

    fileUpload.addEventListener("dragleave", event => {
        event.preventDefault();
        fileUpload.classList.remove("drag-over");
    });

    fileUpload.addEventListener("drop", event => {
        event.preventDefault();
        fileUpload.classList.remove("drag-over");

        handleFiles(event.dataTransfer.files);
    });

    returnHome.addEventListener("click", () => {
        fileList.hidden = true;
        fileList.classList.remove("fade-in");
        returnPanel.hidden = true;

        fileUpload.hidden = false;
        fileUpload.classList.remove("fade-out");
        converterHeader.classList.remove("fade-out");

        fileInput.value = "";
    });
}

export function setupFileDropdown() {
    const conversionDropdown = document.querySelector(".conversion-types");
    const fileDropdown = document.querySelector(".file-conversion-types");
    const fileHeader = document.querySelector(".file-dropdown-header");

    function openFileDropdown() {
        conversionDropdown.hidden = true;
        fileDropdown.hidden = false;

        fileHeader.setAttribute("aria-expanded", "true");
        fileDropdown.querySelector(".file-dropdown-content").classList.add("open");
    }
    return openFileDropdown;
}