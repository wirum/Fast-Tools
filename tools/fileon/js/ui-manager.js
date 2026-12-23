import { showError } from "./utils/errors.js";
import { QueueManager } from "./utils/queue-manager.js";
import { validateFile } from "./utils/validation.js";
import { getDeviceMemory, getFileWarningThreshold } from "./utils/device-memory.js";
import { extractArchive, downloadExtractedFile, downloadExtractedFiles } from "./converters/archive-converter.js";

// @ts-expect-error JSZip is loaded globally by the CDN script.
const JSZip = window.JSZip;

function isToolPage(page) {
    return page === "zip-tool" || page === "compress-tool";
}

export function renderConverters(converters, currentPage, listSelector = ".conversion-list") {
    const conversionList = document.querySelector(listSelector);

    converters.forEach(converter => {
        const button = document.createElement("button");

        button.classList.add("conversion-item");
        button.dataset.converter = converter.id;

        button.addEventListener("click", () => {
            if (currentPage === "index") {
                window.location.href = converter.path;
            } else if (isToolPage(currentPage)) {
                window.location.href = `../../../${converter.path}`;
            } else {
                window.location.href = `../${converter.path}`;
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

export function renderFileTools(fileTools, currentPage) {
    const fileToolList = document.querySelector(".file-tool-list");

    if (!fileToolList) {
        return;
    }

    fileTools.forEach(tool => {
        const button = document.createElement("button");

        button.classList.add("conversion-item");
        button.dataset.tool = tool.id;

        button.addEventListener("click", () => {
            const targetPath = currentPage === "index"
                ? tool.path
                : isToolPage(currentPage)
                    ? `../../../${tool.path}`
                    : `../${tool.path}`;

            console.log({
                currentPage,
                toolPath: tool.path,
                target: new URL(targetPath, window.location.href).href
            });
            window.location.href = targetPath;
        });

        button.innerHTML = `
            <span class="material-symbols-outlined">
                ${tool.icon}
            </span>
            ${tool.name}
        `;

        fileToolList.appendChild(button);
    });
}

export function setupDropdown() {
    const dropdownHeaders = document.querySelectorAll(".dropdown-header");

    dropdownHeaders.forEach(dropdownHeader => {
        const contentId = dropdownHeader.getAttribute("aria-controls");
        const dropdownContent = document.getElementById(contentId);

        dropdownContent.classList.add("open");
        dropdownHeader.setAttribute("aria-expanded", "true");

        dropdownHeader.addEventListener("click", () => {
            const isOpen = dropdownHeader.getAttribute("aria-expanded") === "true";

            dropdownContent.classList.toggle("open");
            dropdownHeader.setAttribute("aria-expanded", String(!isOpen));
        });
    });
}

export function setupFileUpload(converters) {
    console.info("[FileOn][INFO] Device memory:", getDeviceMemory() || "unknown", "GB.");
    console.info("[FileOn][INFO] Memory warning threshold:", getFileWarningThreshold(), "files.");

    const currentPage = document.body.dataset.page;
    const selectFiles = document.querySelector(".select-files");
    const fileInput = document.querySelector(".file-input");
    const fileUpload = document.querySelector(".file-upload");

    const downloadAllExtracted = document.querySelector(".download-all-extracted");

    const zipModeButtons = document.querySelectorAll(".zip-mode");
    const zipAction = document.querySelector(".zip-action");
    if (zipAction) {
        zipAction.classList.add("start-batch");
    }
    const conversionActions = document.querySelector(".conversion-actions");
    const conversionSettings = document.querySelector(".conversion-settings");

    function setCompressionControlsVisible(visible) {
        if (currentPage === "compress-tool") {
            conversionSettings.hidden = !visible;
            conversionActions.hidden = !visible;
        }
    }

    const uploadTitle = fileUpload.querySelector("h3");
    const uploadDescription = fileUpload.querySelector("p");

    let zipMode = "zip";
    let allExtractedFiles = [];

    if (downloadAllExtracted) {
        downloadAllExtracted.addEventListener("click", () => {
            downloadExtractedFiles(allExtractedFiles);
        });
    }

    zipModeButtons.forEach(button => {
        button.addEventListener("click", () => {
            zipMode = button.dataset.mode;

            const uploadContent = document.querySelector(".zip-upload-content");
            uploadContent.classList.add("open");

            zipModeButtons.forEach(btn => btn.classList.remove("active"));

            zipModeButtons.forEach(modeButton => {
                modeButton.classList.remove("button-primary", "active");
                modeButton.classList.add("button-secondary");
            });

            button.classList.remove("button-secondary");
            button.classList.add("button-primary", "active");

            if (zipMode === "zip") {
                uploadTitle.textContent = "Select files to compress";
                uploadDescription.textContent = "Create a ZIP archive from your selected files.";
                fileInput.accept = "";
            } else {
                uploadTitle.textContent = "Select ZIP archives";
                uploadDescription.textContent = "Choose ZIP files to extract their contents.";
                fileInput.accept = ".zip,application/zip";
            }
        });
    });

    const fileList = document.querySelector(".file-list");

    const extractionResults = document.querySelector(".extraction-results");
    const extractedFilesList = document.querySelector(".extracted-file-list");

    let batchContainer = fileList.querySelector(".batch-groups");
    if (!batchContainer) {
        batchContainer = document.createElement("div");
        batchContainer.classList.add("batch-groups");
        fileList.appendChild(batchContainer);
    }

    let startBatchButton = fileList.querySelector(".start-batch");
    if (!startBatchButton) {
        startBatchButton = document.createElement("button");
        startBatchButton.classList.add("button", "button-primary", "start-batch");
        startBatchButton.type = "button";
        startBatchButton.textContent = "Start Batch";
        startBatchButton.hidden = true;
        fileList.appendChild(startBatchButton);
    }

    const returnPanel = document.querySelector(".return-panel");
    const returnHome = document.querySelector(".return-home");
    const mainButton = document.querySelector(".nav-home");
    const backButton = document.querySelector(".nav-back");

    const fileTemplate = document.querySelector("#file-template");

    const converterHeader = document.querySelector(".converter-header");

    const queueManager = new QueueManager();
    const batchGroups = new Map();

    const imagePreview = document.createElement("div");
    imagePreview.classList.add("batch-image-preview");

    const previewImage = document.createElement("img");
    previewImage.alt = "Image preview";

    const previewLabel = document.createElement("span");
    previewLabel.classList.add("batch-image-preview-label");
    previewLabel.textContent = "PREVIEW";

    imagePreview.appendChild(previewImage);
    imagePreview.appendChild(previewLabel);
    document.body.appendChild(imagePreview);

    let previewTimeout = null;
    let previewObjectURL = null;

    function hideImagePreview() {
        clearTimeout(previewTimeout);
        imagePreview.classList.remove("visible");

        if (previewObjectURL) {
            URL.revokeObjectURL(previewObjectURL);
            previewObjectURL = null;
        }

        previewImage.removeAttribute("src");
    }

    function showImagePreview(file, fileName) {
        clearTimeout(previewTimeout);

        previewTimeout = setTimeout(() => {
            if (previewObjectURL) {
                URL.revokeObjectURL(previewObjectURL);
            }

            previewObjectURL = URL.createObjectURL(file);
            previewImage.src = previewObjectURL;

            const rect = fileName.getBoundingClientRect();

            const previewWidth = 220;
            const previewHeight = 180;

            let left = rect.left;
            let top = rect.top - previewHeight - 12;

            left = Math.max(8, Math.min(left, window.innerWidth - previewWidth - 8));
            top = Math.max(8, top);

            imagePreview.style.left = `${left}px`;
            imagePreview.style.top = `${top}px`;

            imagePreview.classList.add("visible");
        }, 800);
    }

    function addToQueue(file, converter, format, fileElement, button) {
        queueManager.addFiles([{
            file: file,
            converter: converter,
            format: format,
            fileInfo: fileElement,
            button: button
        }]);

    }

    async function startBatch() {
        const groups = Array.from(batchGroups.values());

        const pendingFiles = groups.reduce((total, group) => {
            return total + group.files.filter(file => {
                const queueItem = queueManager.queue.find(item => item.file === file);
                return !queueItem || queueItem.status === "pending";
            }).length;
        }, 0);

        if (pendingFiles === 0 && queueManager.queue.length > 0) {
            console.warn("[FileOn][WARN] Batch start skipped: no pending files in the queue.");
            return;
        }

        if (queueManager.isProcessing || groups.length === 0) {
            console.warn("[FileOn][WARN] Batch start skipped:", queueManager.isProcessing ? "queue already processing" : "no file groups");
            return;
        }

        const invalidGroup = groups.find(group => !group.outputFormat);

        if (invalidGroup) {
            console.warn("[FileOn][WARN] Batch skipped: output format missing for", invalidGroup.extension.toUpperCase());
            showError(
                "Missing output format",
                "Please select an output format for all file groups before starting the batch conversion.",
                `File group: ${invalidGroup.extension.toUpperCase()}`
            );
            return;
        }

        startBatchButton.disabled = true;
        try {
            groups.forEach(group => {
                group.files.forEach(file => {
                    const existingItem = queueManager.queue.find(item => item.file === file);

                    if (existingItem) {
                        return;
                    }
                    const fileElement = Array.from(document.querySelectorAll(".batch-file")).find(element => {
                        return element.fileReference === file;
                    });

                    if (!fileElement) {
                        throw new Error(`Could not find the interface for ${file.name}`);
                    }

                    addToQueue(file, group.converter, group.outputFormat, fileElement, null);
                });
            });

            await queueManager.processQueue(async (item, onProgress) => {
                return await item.converter.convert(item.file, item.format, onProgress, false);
            });

            await downloadBatchResults(groups);

            returnPanel.hidden = false;
        } catch (error) {
            console.error("[FileOn][ERROR] Batch processing failed:", "Files:", groups.reduce((count, group) => count + group.files.length, 0), "Error:", error instanceof Error ? error.message : String(error || "Unknown error"));
            showError(
                "Batch conversion failed",
                "An unexpected error occurred during batch conversion.",
                error.message
            );
        } finally {
            startBatchButton.disabled = false;
        }
    }

    startBatchButton.addEventListener("click", startBatch);

    function downloadBlob(blob, filename) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);
    }

    async function downloadBatchResults(groups) {
        for (const group of groups) {
            const results = group.files
                .map(file => queueManager.queue.find(item => item.file === file))
                .filter(item => item && item.status === "completed" && item.output instanceof Blob && item.outputFilename);

            if (results.length === 0) {
                continue;
            }

            if (results.length > 35) {
                const zip = new JSZip();
                const usedNames = new Set();

                results.forEach(item => {
                    let filename = item.outputFilename;
                    let name = filename;
                    let counter = 1;

                    while (usedNames.has(filename)) {
                        const dotIndex = name.lastIndexOf(".");
                        if (dotIndex > 0) {
                            filename = `${name.slice(0, dotIndex)} (${counter})${name.slice(dotIndex)}`;
                        } else {
                            filename = `${name} (${counter})`;
                        }
                        counter++;
                    }

                    usedNames.add(filename);
                    zip.file(filename, item.output);
                });

                const zipBlob = await zip.generateAsync({ type: "blob" });
                downloadBlob(zipBlob, `fileon-${group.extension}.zip`);
            } else {
                results.forEach(item => {
                    downloadBlob(item.output, item.outputFilename);
                });
            }
        }
    }

    queueManager.onUpdate = (queue) => {
        const removeButtons = document.querySelectorAll(".batch-file-remove");

        removeButtons.forEach(button => {
            if (button.disabled !== queueManager.isProcessing) {
                button.disabled = queueManager.isProcessing;
            }
        });

        queue.forEach(item => {
            if (!item.fileInfo) {
                return;
            }

            const fileProgress = item.fileInfo.querySelector(".file-progress");
            const progressBar = fileProgress.querySelector(".progress-bar");
            const progressStatus = fileProgress.querySelector(".progress-status");

            fileProgress.hidden = false;
            progressBar.value = item.progress;

            if (item.status === "pending") {
                progressStatus.textContent = "Waiting...";
            } else if (item.status === "processing") {
                progressStatus.textContent = item.message || "Processing...";
            } else if (item.status === "completed") {
                progressStatus.textContent = "Completed!";
                progressBar.value = 100;
            } else if (item.status === "failed") {
                progressStatus.textContent = `Failed: ${item.error || "Unknown error"}`;
            } else if (item.status === "cancelled") {
                progressStatus.textContent = "Cancelled.";
            }


            const removeButton = item.fileInfo.querySelector(".batch-file-remove");

            if (removeButton) {
                const icon = removeButton.querySelector(".material-symbols-outlined");

                if (item.status === "failed") {
                    icon.textContent = "refresh";
                    removeButton.setAttribute("aria-label", "Retry file");
                } else {
                    icon.textContent = "delete";
                    removeButton.setAttribute("aria-label", "Remove file");
                }
            }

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

            if (item.status === "cancelled") {
                item.button.textContent = "Cancelled";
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

    function createBatchGroups(files) {
        batchGroups.clear();

        files.forEach(file => {
            const extension = getFileExtension(file);

            if (!batchGroups.has(extension)) {
                let converter;

                if (document.body.dataset.page === "texts") {
                    converter = converters.find(converter => converter.id === "text");
                } else if (document.body.dataset.page === "documents") {
                    converter = converters.find(converter => converter.id === "document");
                } else if (document.body.dataset.page === "data") {
                    converter = converters.find(converter => converter.id === "data");
                } else if (document.body.dataset.page === "images") {
                    converter = converters.find(converter => converter.id === "image");
                } else if (document.body.dataset.page === "compresseds") {
                    converter = converters.find(converter => converter.id === "compresseds");
                } else {
                    converter = converters.find(converter => converter.formats.includes(extension));
                }

                if (!converter) {
                    throw new Error(`No converter is available for the ${extension.toUpperCase()} file group.`);
                }

                batchGroups.set(extension, {
                    extension: extension,
                    converter: converter,
                    files: [],
                    outputFormat: ""
                });
            }
            batchGroups.get(extension).files.push(file);
        });

    }

    function renderBatchGroups() {
        batchContainer.innerHTML = "";
        hideImagePreview();

        let totalFiles = 0;

        batchGroups.forEach(group => {
            totalFiles += group.files.length;
        });

        const isLargeBatch = totalFiles >= getFileWarningThreshold();

        batchGroups.forEach(group => {
            const groupElement = document.createElement("div");
            groupElement.classList.add("batch-group");

            const header = document.createElement("div");
            header.classList.add("batch-group-header");

            const title = document.createElement("h3");
            title.classList.add("batch-group-title");
            title.textContent = `${group.extension.toUpperCase()} (${group.converter.name.replace(" Converter", "").toUpperCase()})`;

            const count = document.createElement("span");
            count.classList.add("batch-group-count");
            count.textContent = `${group.files.length} files`;

            header.append(title, count);

            const conversion = document.createElement("div");
            conversion.classList.add("batch-group-conversion");

            const label = document.createElement("span");
            label.textContent = group.extension.toUpperCase();

            const arrow = document.createElement("span");
            arrow.className = "material-symbols-outlined";
            arrow.textContent = "keyboard_double_arrow_right";

            conversion.append(label, arrow);

            const select = document.createElement("select");

            const placeHolder = document.createElement("option");
            placeHolder.value = "";
            placeHolder.textContent = "Select format";
            placeHolder.disabled = true;
            placeHolder.selected = true;

            select.appendChild(placeHolder);

            group.converter.conversions.forEach(format => {
                if (format === group.extension) {
                    return;
                }

                const option = document.createElement("option");
                option.value = format;
                option.textContent = format.toUpperCase();
                option.selected = format === group.outputFormat;

                select.appendChild(option);
            });
            placeHolder.selected = !group.outputFormat;

            select.addEventListener("change", () => {
                group.outputFormat = select.value;
            });

            conversion.append(select);

            const filesContainer = document.createElement("div");
            filesContainer.classList.add("batch-group-files");

            let groupFilesContainer = filesContainer;

            if (isLargeBatch) {
                const details = document.createElement("details");
                details.classList.add("batch-group-details");

                const summary = document.createElement("summary");
                summary.textContent = `Show ${group.files.length} individual files`;

                details.append(summary, filesContainer);
                groupFilesContainer = details;
            }
            group.files.forEach(file => {
                const fileElement = document.createElement("div");
                fileElement.classList.add("batch-file");
                fileElement.fileReference = file;

                const queueItem = queueManager.queue.find(item => item.file === file);

                if (queueItem) {
                    queueItem.fileInfo = fileElement;
                }

                const fileProgress = document.createElement("div");
                fileProgress.classList.add("file-progress");
                fileProgress.hidden = true;

                const progressStatus = document.createElement("span");
                progressStatus.classList.add("progress-status");
                progressStatus.textContent = "Waiting...";

                const progressBar = document.createElement("progress");
                progressBar.classList.add("progress-bar");
                progressBar.value = 0;
                progressBar.max = 100;

                fileProgress.append(progressStatus, progressBar);

                const fileName = document.createElement("span");
                fileName.classList.add("batch-file-name");
                fileName.textContent = file.name;

                if (file.type.startsWith("image/")) {
                    fileName.addEventListener("mouseenter", () => {
                        showImagePreview(file, fileName);
                    });

                    fileElement.addEventListener("mouseleave", hideImagePreview);
                }

                const removeButton = document.createElement("button");
                removeButton.classList.add("batch-file-remove");
                removeButton.type = "button";
                removeButton.disabled = queueManager.isProcessing;
                removeButton.setAttribute("aria-label", "Remove file");

                const removeIcon = document.createElement("span");
                removeIcon.className = "material-symbols-outlined";
                removeIcon.textContent = "delete";

                removeButton.appendChild(removeIcon);

                removeButton.addEventListener("click", async () => {
                    if (queueManager.isProcessing) {
                        return;
                    }
                    const queueItem = queueManager.queue.find(item => item.file === file);

                    if (queueItem && queueItem.status === "failed") {
                        await queueManager.processQueue(async (item, onProgress) => {
                            return await item.converter.convert(item.file, item.format, onProgress, false);
                        });
                        return;
                    }

                    group.files = group.files.filter(item => item !== file);

                    if (queueItem) {
                        queueManager.queue = queueManager.queue.filter(item => item !== queueItem);
                        queueManager.notifyUpdate();
                    }

                    if (group.files.length === 0) {
                        setCompressionControlsVisible(false);
                        fileList.hidden = true;
                        fileList.classList.remove("fade-in");

                        fileUpload.hidden = false;
                        fileUpload.classList.remove("fade-out");
                        converterHeader.classList.remove("fade-out");

                        fileInput.value = "";
                        return;
                    }
                    renderBatchGroups();
                });
                fileElement.append(fileName, fileProgress, removeButton);
                filesContainer.appendChild(fileElement);
            });
            groupElement.append(header, conversion, groupFilesContainer);
            batchContainer.appendChild(groupElement);
        });
        startBatchButton.hidden = batchGroups.size === 0;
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

    function transitionToFileList() {
        if (currentPage !== "index") {
            mainButton.hidden = true;

        }
        backButton.hidden = false;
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

    async function handleFiles(files) {
        const selectedFiles = Array.from(files);

        if (selectedFiles.length === 0) {
            return;
        }

        const validFiles = [];
        const invalidFiles = [];

        for (const file of selectedFiles) {
            let result;

            if (document.body.dataset.page === "zip-tool") {
                const lowerName = file.name.toLowerCase();

                if (zipMode === "unzip") {
                    result = {
                        valid: lowerName.endsWith(".zip"),
                        error: lowerName.endsWith(".zip") ? null : {
                            title: "Invalid file format",
                            message: "Only ZIP archives can be extracted.",
                            details: `File received: ${file.name}`
                        }
                    };
                } else {
                    result = {
                        valid: true,
                        error: null
                    };
                }
            } else {
                result = await validateFile(
                    file,
                    converters,
                    document.body.dataset.page
                );
            }

            if (!result.valid) {
                invalidFiles.push(result);
                continue;
            }

            validFiles.push(file);
        }

        if (invalidFiles.length === 1) {
            const result = invalidFiles[0];

            showError(
                result.error.title,
                result.error.message,
                result.error.details
            );
        } else if (invalidFiles.length > 1) {
            const fileNames = invalidFiles.map(item => item.error.details);

            showError(
                "Unsupported files",
                "The following files can't be imported:",
                fileNames.join("\n")
            );
        }

        if (currentPage === "compress-tool") {
            document.dispatchEvent(new CustomEvent("fileon:files-selected", {
                detail: { files: validFiles }
            }));
        }

        if (validFiles.length === 0) {
            setCompressionControlsVisible(false);
            console.warn("[FileOn][WARN] File selection skipped: no valid files.");
            return;
        }

        setCompressionControlsVisible(true);

        if (document.body.dataset.page === "zip-tool") {
            queueManager.clear();

            batchGroups.clear();
            batchContainer.innerHTML = "";
            startBatchButton.hidden = true;

            const groupElement = document.createElement("div");
            groupElement.classList.add("batch-group");

            const header = document.createElement("div");
            header.classList.add("batch-group-header");

            const title = document.createElement("h3");
            title.classList.add("batch-group-title");
            title.textContent = zipMode === "zip" ? "ZIP ARCHIVE" : "ZIP EXTRACTION";

            const count = document.createElement("span");
            count.classList.add("batch-group-count");
            count.textContent = `${validFiles.length} files`;

            header.append(title, count);

            const filesContainer = document.createElement("div");
            filesContainer.classList.add("batch-group-files");

            validFiles.forEach(file => {
                const fileElement = document.createElement("div");
                fileElement.classList.add("batch-file");

                const fileName = document.createElement("span");
                fileName.classList.add("batch-file-name");
                fileName.textContent = file.name;

                fileName.addEventListener("mouseenter", () => {
                    if (file.type.startsWith("image/")) {
                        showImagePreview(file, fileName);
                    }
                });

                fileName.addEventListener("mouseleave", hideImagePreview);

                const removeButton = document.createElement("button");
                removeButton.classList.add("batch-file-remove");
                removeButton.type = "button";
                removeButton.setAttribute("aria-label", "Remove file");

                const removeIcon = document.createElement("span");
                removeIcon.className = "material-symbols-outlined";
                removeIcon.textContent = "delete";

                removeButton.appendChild(removeIcon);

                removeButton.addEventListener("click", () => {
                    const fileIndex = validFiles.indexOf(file);

                    if (fileIndex === -1) {
                        return;
                    }

                    validFiles.splice(fileIndex, 1);
                    fileElement.remove();

                    count.textContent = `${validFiles.length} files`;

                    if (validFiles.length === 0) {
                        fileList.hidden = true;
                        fileList.classList.remove("fade-in");

                        batchContainer.innerHTML = "";
                        conversionActions.hidden = true;

                        fileUpload.hidden = false;
                        fileUpload.classList.remove("fade-out");
                        converterHeader.classList.remove("fade-out");

                        fileInput.value = "";
                    }
                });

                fileElement.append(fileName, removeButton);
                filesContainer.appendChild(fileElement);
            });

            groupElement.append(header, filesContainer);
            batchContainer.appendChild(groupElement);

            transitionToFileList();

            conversionActions.hidden = false;

            zipAction.textContent = zipMode === "zip" ? "Compress files" : "Extract files";

            zipAction.onclick = async () => {
                zipAction.disabled = true;
                zipAction.textContent = zipMode === "zip" ? "Compressing..." : "Extracting...";

                try {
                    if (zipMode === "zip") {
                        const zip = new JSZip();

                        validFiles.forEach(file => {
                            zip.file(file.name, file);
                        });

                        const zipBlob = await zip.generateAsync(
                            {
                                type: "blob",
                                compression: "DEFLATE",
                                compressionOptions: { level: 6 }
                            }
                        );

                        const downloadUrl = URL.createObjectURL(zipBlob);
                        const link = document.createElement("a");

                        link.href = downloadUrl;
                        link.download = "archive.zip";
                        link.click();

                        setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);

                        zipAction.textContent = "Completed!";
                    } else {
                        allExtractedFiles = [];
                        extractedFilesList.innerHTML = "";

                        for (const file of validFiles) {
                            const extractedFiles = await extractArchive(file);

                            allExtractedFiles.push(...extractedFiles);
                        }

                        allExtractedFiles.forEach(extractedFile => {
                            const extractedFileItem = document.createElement("div");
                            const fileName = document.createElement("span");
                            const downloadButton = document.createElement("button");

                            extractedFileItem.classList.add("extracted-file-item");
                            fileName.textContent = extractedFile.name;

                            downloadButton.classList.add("button", "button-secondary");
                            downloadButton.type = "button";
                            downloadButton.textContent = "Download";

                            downloadButton.addEventListener("click", () => {
                                downloadExtractedFile(extractedFile);
                            });

                            extractedFileItem.append(fileName, downloadButton);
                            extractedFilesList.appendChild(extractedFileItem);
                        });

                        extractionResults.hidden = false;

                        if (downloadAllExtracted) {
                            downloadAllExtracted.hidden = false;
                        }

                        zipAction.textContent = "Extraction completed!";
                    }
                    returnPanel.hidden = false;
                } catch (error) {
                    showError(
                        "Operation failed",
                        "An error occurred while processing your files.",
                        error.message
                    );

                    zipAction.disabled = false;
                    zipAction.textContent = zipMode === "zip" ? "Compress files" : "Extract files";

                    console.error("[FileOn][ERROR] Archive extraction failed:", error);
                } finally {
                    zipAction.disabled = false;
                    zipAction.textContent = zipMode === "zip" ? "Compress files" : "Extract files";
                }
            };

            return;
        }

        const totalSize = validFiles.reduce((total, file) => {
            return total + file.size;
        }, 0);

        const giganticFiles = validFiles.filter(file => {
            return file.size > 100 * 1024 ** 2;
        });

        const warnings = [];

        if (giganticFiles.length > 0) {
            warnings.push(
                `${giganticFiles.length} file(s) exceed 100 MB: ${giganticFiles.map(file => file.name).join(", ")}`
            );
        }

        if (totalSize > 500 * 1024 ** 2) {
            warnings.push(`Total upload size: ${formatSize(totalSize)}.`);
        }

        const fileThreshold = getFileWarningThreshold();

        if (validFiles.length >= fileThreshold) {
            warnings.push(`Large file batch: ${validFiles.length} files selected. Device memory warning threshold: ${fileThreshold} files.`);
        }

        if (warnings.length > 0) {
            console.warn("[FileOn][WARN] Large upload:", warnings);

            showError(
                "Large upload warning",
                "This upload may consume significant memory and affect browser performance. You can still continue with the conversion.",
                warnings.join("\n")
            );
        }

        queueManager.clear();
        fileList.querySelectorAll(".file-preview, .file-info").forEach(element => element.remove());

        if (validFiles.length >= 2) {
            createBatchGroups(validFiles);
            renderBatchGroups();
            transitionToFileList();
            return;
        }

        batchGroups.clear();
        renderBatchGroups();

        validFiles.forEach(file => {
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

            const fileTemplateContent = fileTemplate.content.cloneNode(true);

            const filePreview = fileTemplateContent.querySelector(".file-preview");
            const fileInfo = fileTemplateContent.querySelector(".file-info");

            const fileActions = fileInfo.querySelector(".file-actions");

            fileInfo.querySelector(".file-name").textContent = file.name;
            fileInfo.querySelector(".file-format").textContent = extension || "Unknown";
            fileInfo.querySelector(".file-size").textContent = formatSize(file.size);
            fileInfo.querySelector(".file-mime").textContent = file.type || "Unknown";
            fileInfo.querySelector(".file-date").textContent = new Date(file.lastModified).toLocaleString("en-US");

            fileList.append(filePreview, fileInfo);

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

            if (converter && converter.convert && !(currentPage === "compress-tool" && converter.id === "image")) {
                converter.conversions.forEach(format => {
                    if (format === extension) {
                        return;
                    }

                    const button = document.createElement("button");

                    button.classList.add("button", "button-secondary", "file-action");
                    button.dataset.format = format;
                    button.textContent = `Convert to ${format.toUpperCase()}`;
                    fileActions.appendChild(button);

                    button.addEventListener("click", async () => {
                        button.disabled = true;
                        button.textContent = "Converting...";

                        const actionButtons = fileInfo.querySelectorAll(".file-action");

                        actionButtons.forEach(actionButton => {
                            actionButton.disabled = true;
                        });

                        const fileProgress = fileInfo.querySelector(".file-progress");
                        const progressStatus = fileInfo.querySelector(".progress-status");
                        const progressBar = fileInfo.querySelector(".progress-bar");

                        fileProgress.hidden = false;
                        progressStatus.textContent = `Converting ${extension.toUpperCase()} to ${format.toUpperCase()}...`;
                        progressBar.value = 0;

                        await new Promise(resolve => setTimeout(resolve, 500));

                        try {
                            console.info("[FileOn][INFO] File conversion started:", file.name, "Extension:", extension, "Size:", file.size, "bytes", "Converter:", converter.id, "Output format:", format);
                            const output = await converter.convert(file, format, (progress, status) => {
                                progressBar.value = progress;
                                progressStatus.textContent = status;
                            });

                            if (!output || !(output.blob instanceof Blob) || typeof output.filename !== "string" || !output.filename.trim()) {
                                throw new Error("Conversion did not produce a valid output file.");
                            }

                            console.info("[FileOn][INFO] File conversion final status:", file.name, "Extension:", extension, "Size:", file.size, "bytes", "Output size:", output.blob.size, "bytes", "Converter:", converter.id, "Output format:", format, "Status: COMPLETED");
                            progressStatus.textContent = `Conversion to ${format.toUpperCase()} completed!`;
                            progressBar.value = 100;
                            returnPanel.hidden = false;
                        } catch (error) {
                            console.error("[FileOn][ERROR] File conversion final status:", file.name, "Extension:", extension, "Size:", file.size, "bytes", "Converter:", converter.id, "Output format:", format, "Status: FAILED", "Error:", error instanceof Error ? error.message : String(error || "Unknown error"));
                            progressStatus.textContent = `Conversion failed: ${error.message}`;
                            showError(
                                "Conversion failed",
                                "An error occurred while converting this file.",
                                error.message
                            );
                        } finally {
                            actionButtons.forEach(actionButton => {
                                actionButton.disabled = false;

                                if (actionButton.dataset.format) {
                                    actionButton.textContent = `Convert to ${actionButton.dataset.format.toUpperCase()}`;
                                }
                            });
                        }
                    });

                });
                if (converter.id === "compresseds") {
                    const extractButton = document.createElement("button");

                    extractButton.classList.add("button", "button-secondary", "file-action");
                    extractButton.type = "button";
                    extractButton.textContent = "Extract";

                    fileActions.appendChild(extractButton);

                    extractButton.addEventListener("click", async () => {
                        extractButton.disabled = true;
                        extractButton.textContent = "Extracting...";

                        const fileProgress = fileInfo.querySelector(".file-progress");
                        const progressStatus = fileInfo.querySelector(".progress-status");
                        const progressBar = fileInfo.querySelector(".progress-bar");

                        fileProgress.hidden = false;
                        progressStatus.textContent = "Preparing extraction...";
                        progressBar.value = 0;

                        try {
                            const files = await extractArchive(file, (progress, status) => {
                                progressBar.value = progress;
                                progressStatus.textContent = status;
                            });

                            if (files.length === 0) {
                                throw new Error("No files found in the archive.");
                            }

                            allExtractedFiles.push(...files);

                            for (const extractedFile of files) {
                                const item = document.createElement("div");
                                const name = document.createElement("span");
                                const downloadButton = document.createElement("button");


                                name.textContent = extractedFile.name;

                                downloadButton.type = "button";
                                downloadButton.textContent = "Download";
                                downloadButton.classList.add("button", "button-secondary", "file-action");

                                downloadButton.addEventListener("click", async () => {
                                    downloadExtractedFile(extractedFile);
                                });

                                item.append(name, downloadButton);
                                extractedFilesList.appendChild(item);
                            }

                            extractionResults.hidden = false;

                            progressBar.value = 100;
                            progressStatus.textContent = `${files.length} files extracted successfully!`;
                        } catch (error) {
                            progressStatus.textContent = `Extraction failed: ${error.message}`;

                            showError(
                                "Extraction failed",
                                "An error occurred while extracting the archive.",
                                error.message
                            );
                        } finally {
                            extractButton.disabled = false;
                            extractButton.textContent = "Extract";
                        }
                    });
                }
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

            fileList.append(filePreview, fileInfo);
        });

        transitionToFileList();
    }

    selectFiles.addEventListener("click", () => {
        fileInput.click();
    });

    fileInput.addEventListener("change", () => {
        handleFiles(fileInput.files);
    });

    // IMPORT TEXT FROM TEXT WRITER
    const incomingText = localStorage.getItem("fileon:incoming-text");

    if (incomingText !== null && currentPage === "documents") {
        localStorage.removeItem("fileon:incoming-text");

        const file = new File(
            [incomingText],
            "document.txt",
            { type: "text/plain" }
        );

        handleFiles([file]);
    }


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

    backButton.addEventListener("click", () => {
        returnHome.click();
    });


    returnHome.addEventListener("click", () => {
        queueManager.clear();
        batchGroups.clear();
        setCompressionControlsVisible(false);
        if (currentPage !== "index") {
            mainButton.hidden = false;
        }

        backButton.hidden = true;

        if (currentPage === "compress-tool") {
            document.dispatchEvent(new CustomEvent("fileon:files-selected", {
                detail: { files: [] }
            }));
        }

        fileList.querySelectorAll(".file-info").forEach(fileInfo => fileInfo.remove());

        renderBatchGroups();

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