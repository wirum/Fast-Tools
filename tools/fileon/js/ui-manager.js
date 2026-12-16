import { showError } from "./utils/errors.js";
import { QueueManager } from "./utils/queue-manager.js";
import { validateFile } from "./utils/validation.js";
import { getFileWarningThreshold } from "./utils/device-memory.js";

export function renderConverters(converters, currentPage) {
    const conversionList = document.querySelector(".conversion-list");
    console.log("[FileOn] Converter navigation rendering started:", currentPage, converters.length, "converter(s).");
    converters.forEach(converter => {
        const button = document.createElement("button");

        button.classList.add("conversion-item");
        button.dataset.converter = converter.id;

        button.addEventListener("click", () => {
            console.log("[FileOn] Converter navigation selected:", converter.id, "Page:", currentPage);
            if (currentPage === "index") {
                window.location.href = converter.path;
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
    console.log("[FileOn] Converter navigation rendering finished:", currentPage);

    console.log("[FileOn] Memory warning threshold:", getFileWarningThreshold(), "files.");
    console.log("[FileOn] Device memory:", navigator.deviceMemory || "unknown", "GB.");
}

export function setupDropdown() {
    const dropdownHeader = document.querySelector(".dropdown-header");
    const dropdownContent = document.querySelector(".dropdown-content");

    dropdownContent.classList.add("open");
    dropdownHeader.setAttribute("aria-expanded", "true");
    console.log("[FileOn] Dropdown state changed: open.");

    dropdownHeader.addEventListener("click", () => {
        const isOpen = dropdownHeader.getAttribute("aria-expanded") === "true";

        dropdownContent.classList.toggle("open");
        dropdownHeader.setAttribute("aria-expanded", String(!isOpen));
        console.log("[FileOn] Dropdown state changed:", !isOpen ? "open" : "closed");
    });
}

export function setupFileUpload(converters) {
    const selectFiles = document.querySelector(".select-files");
    const fileInput = document.querySelector(".file-input");
    const fileUpload = document.querySelector(".file-upload");
    const fileList = document.querySelector(".file-list");

    let batchContainer = fileList.querySelector(".batch-groups");
    if (!batchContainer) {
        batchContainer = document.createElement("div");
        batchContainer.classList.add("batch-groups");
        fileList.appendChild(batchContainer);
    }

    let startBatchButton = fileList.querySelector(".start-batch");
    if (!startBatchButton) {
        startBatchButton = document.createElement("button");
        startBatchButton.classList.add("start-batch");
        startBatchButton.type = "button";
        startBatchButton.textContent = "Start Batch";
        startBatchButton.hidden = true;
        fileList.appendChild(startBatchButton);
    }

    const returnPanel = document.querySelector(".return-panel");
    const returnHome = document.querySelector(".return-home");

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

        console.log("[FileOn] Conversion added to queue:", file.name, format);
    }

    async function startBatch() {
        const groups = Array.from(batchGroups.values());

        const pendingFiles = groups.reduce((total, group) => {
            return total + group.files.filter(file => {
                const queueItem = queueManager.queue.find(item => item.file === file);
                return !queueItem || queueItem.status === "pending";
            }).length;
        }, 0);

        const expectedFiles = groups.reduce((total, group) => total + group.files.length, 0);

        if (pendingFiles === 0 && queueManager.queue.length > 0) {
            console.warn("[FileOn] Batch start ignored: no pending files in the queue.");
            return;
        }

        console.log("[FileOn][Audit] Queue preparation:", {
            groups: groups.length,
            expectedFiles
        });

        if (queueManager.isProcessing || groups.length === 0) {
            console.warn("[FileOn] Batch start ignored:", queueManager.isProcessing ? "queue already processing" : "no file groups");
            return;
        }

        console.log("[FileOn] Batch processing started:", groups.reduce((count, group) => count + group.files.length, 0), "file(s) across", groups.length, "group(s).");
        const invalidGroup = groups.find(group => !group.outputFormat);

        if (invalidGroup) {
            console.warn("[FileOn] Batch rejected: output format missing for", invalidGroup.extension.toUpperCase());
            showError(
                "Missing output format",
                "Please select an output format for all file groups before starting the batch conversion.",
                `File group: ${invalidGroup.extension.toUpperCase()}`
            );
            return;
        }

        startBatchButton.disabled = true;
        console.log("[FileOn] Batch start button state changed: disabled.");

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

            const pendingQueue = queueManager.queue.filter(item => item.status === "pending");

            console.log("[FileOn][Audit] Queue created:", {
                expected: pendingFiles,
                actual: pendingQueue.length,
                matches: pendingFiles === pendingQueue.length
            });

            await queueManager.processQueue(async (item, onProgress) => {
                return await item.converter.convert(item.file, item.format, onProgress);
            });

            const queueSummary = {
                total: queueManager.queue.length,
                completed: queueManager.queue.filter(item => item.status === "completed").length,
                failed: queueManager.queue.filter(item => item.status === "failed").length,
                pending: queueManager.queue.filter(item => item.status === "pending").length,
                processing: queueManager.queue.filter(item => item.status === "processing").length
            };

            console.log("[FileOn][Audit] Final queue summary:", queueSummary);

            returnPanel.hidden = false;
            const failedCount = queueManager.queue.filter(item => item.status === "failed").length;
            if (failedCount > 0) {
                console.warn("[FileOn] Batch processing finished with failed item(s):", failedCount, "of", queueManager.queue.length);
            } else {
                console.log("[FileOn] Batch processing completed:", queueManager.queue.length, "item(s).");
            }
        } catch (error) {
            console.error("[FileOn] Batch processing failed:", "Files:", groups.reduce((count, group) => count + group.files.length, 0), "Error:", error);
            showError(
                "Batch conversion failed",
                "An unexpected error occurred during batch conversion.",
                error.message
            );
        } finally {
            startBatchButton.disabled = false;
            console.log("[FileOn] Batch start button state changed: enabled.");
            console.log("[FileOn] Batch processing finished. Queue preserved.");
        }
    }

    startBatchButton.addEventListener("click", startBatch);

    queueManager.onUpdate = (queue) => {
        const removeButtons = document.querySelectorAll(".batch-file-remove");

        removeButtons.forEach(button => {
            if (button.disabled !== queueManager.isProcessing) {
                button.disabled = queueManager.isProcessing;
                console.log("[FileOn] Batch file remove button state changed:", button.disabled ? "disabled" : "enabled");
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
                if (item.button.textContent !== "Converting..." || !item.button.disabled) {
                    console.log("[FileOn] Conversion button state changed:", item.file.name, "Converting; disabled.");
                }

                item.button.textContent = "Converting...";
                item.button.disabled = true;
            }

            if (item.status === "completed") {
                if (item.button.textContent !== "Completed" || !item.button.disabled) {
                    console.log("[FileOn] Conversion button state changed:", item.file.name, "Completed; disabled.");
                }

                item.button.textContent = "Completed";
                item.button.disabled = true;
            }

            if (item.status === "failed") {
                if (item.button.textContent !== "Failed" || item.button.disabled) {
                    console.warn("[FileOn] Conversion button state changed:", item.file.name, "Failed; enabled for retry.");
                }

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

                console.log("[FileOn] Batch converter selected:", converter.id, "Extension:", extension);
                batchGroups.set(extension, {
                    extension: extension,
                    converter: converter,
                    files: [],
                    outputFormat: ""
                });
            }
            batchGroups.get(extension).files.push(file);
        });

        const groupedFiles = Array.from(batchGroups.values()).reduce((total, group) => total + group.files.length, 0);

        console.log("[FileOn][Audit] Grouping:", {
            groups: batchGroups.size,
            files: groupedFiles,
            expected: files.length,
            matches: groupedFiles === files.length
        });
    }

    function renderBatchGroups() {
        batchContainer.innerHTML = "";
        hideImagePreview();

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
                console.log("[FileOn] Batch output format selected:", group.extension, "to", group.outputFormat);
            });

            conversion.append(select);

            const filesContainer = document.createElement("div");
            filesContainer.classList.add("batch-group-files");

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
                        console.log("[FileOn] Retry button clicked:", file.name);

                        await queueManager.retryItem(queueItem, async (item, onProgress) => {
                            return await item.converter.convert(item.file, item.format, onProgress);
                        });
                        return;
                    }

                    group.files = group.files.filter(item => item !== file);

                    if (queueItem) {
                        queueManager.queue = queueManager.queue.filter(item => item !== queueItem);
                        queueManager.notifyUpdate();
                    }

                    if (group.files.length === 0) {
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
            groupElement.append(header, conversion, filesContainer);
            batchContainer.appendChild(groupElement);
        });
        startBatchButton.hidden = batchGroups.size === 0;
        console.log("[FileOn] Batch interface updated:", batchGroups.size, "group(s); start button", startBatchButton.hidden ? "hidden" : "visible");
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
        fileUpload.classList.add("fade-out");
        converterHeader.classList.add("fade-out");
        console.log("[FileOn] Interface transition started: upload panel to file list.");

        setTimeout(() => {
            fileUpload.hidden = true;
            fileList.hidden = false;
            returnPanel.hidden = true;
            console.log("[FileOn] Interface visibility changed: upload hidden, file list visible, return panel hidden.");

            requestAnimationFrame(() => {
                fileList.classList.add("fade-in");
            });
        }, 300);
    }

    async function handleFiles(files) {
        const selectedFiles = Array.from(files);

        console.log("[FileOn][Audit] Selection:", {
            selected: selectedFiles.length,
            totalSize: selectedFiles.reduce((total, file) => total + file.size, 0)
        });

        if (selectedFiles.length === 0) {
            console.log("[FileOn] File selection completed with no files.");
            return;
        }

        console.log("[FileOn] File selection started:", selectedFiles.length, "file(s); page:", document.body.dataset.page);
        const validFiles = [];
        const invalidFiles = [];

        for (const file of selectedFiles) {
            const result = await validateFile(
                file,
                converters,
                document.body.dataset.page
            );

            if (!result.valid) {
                console.warn("[FileOn] Upload rejected:", file.name, "Extension:", result.extension || "unknown", "MIME type:", file.type || "unknown", "Reason:", result.error.message);
                invalidFiles.push(result);
                continue;
            }

            console.log("[FileOn] Upload accepted:", file.name, "Extension:", result.extension, "MIME type:", file.type || "unknown", "Converter:", result.converter.id);
            validFiles.push(file);
        }
        console.log("[FileOn] File validation summary:", validFiles.length, "accepted;", invalidFiles.length, "rejected.");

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

        if (validFiles.length === 0) {
            console.warn("[FileOn] File selection ended without valid files.");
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
            console.warn("[FileOn] Large upload warning:", warnings);

            showError(
                "Large upload warning",
                "This upload may consume significant memory and affect browser performance. You can still continue with the conversion.",
                warnings.join("\n")
            );
        }

        queueManager.clear();
        fileList.querySelectorAll(".file-info").forEach(fileInfo => fileInfo.remove());

        if (validFiles.length >= 2) {
            console.log("[FileOn] Batch mode selected:", validFiles.length, "valid file(s).");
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

            console.log("[FileOn] File received:", file.name);
            console.log("[FileOn] File extension:", extension);
            console.log("[FileOn] File MIME type:", file.type || "unknown");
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
                    button.dataset.format = format;
                    button.textContent = `Convert to ${format.toUpperCase()}`;
                    fileActions.appendChild(button);

                    button.addEventListener("click", async () => {
                        console.log("[FileOn] Conversion selected:", file.name, "Extension:", extension, "MIME type:", file.type || "unknown", "Converter:", converter.id, "Output format:", format);
                        button.disabled = true;
                        button.textContent = "Converting...";
                        console.log("[FileOn] Conversion button state changed:", file.name, "disabled; text: Converting...");

                        const actionButtons = fileInfo.querySelectorAll(".file-action");

                        actionButtons.forEach(actionButton => {
                            actionButton.disabled = true;
                        });
                        console.log("[FileOn] File action buttons disabled:", file.name, actionButtons.length);

                        const fileProgress = fileInfo.querySelector(".file-progress");
                        console.log("[FileOn] File interface before conversion:", fileInfo.innerHTML);
                        const progressStatus = fileInfo.querySelector(".progress-status");
                        const progressBar = fileInfo.querySelector(".progress-bar");

                        fileProgress.hidden = false;
                        progressStatus.textContent = `Converting ${extension.toUpperCase()} to ${format.toUpperCase()}...`;
                        progressBar.value = 0;

                        await new Promise(resolve => setTimeout(resolve, 500));

                        try {
                            console.log("[FileOn] Conversion started:", file.name, "Extension:", extension, "MIME type:", file.type || "unknown", "Output format:", format);
                            let nextProgressMilestone = 25;

                            await converter.convert(file, format, (progress, status) => {
                                progressBar.value = progress;
                                progressStatus.textContent = status;
                                if (progress >= nextProgressMilestone) {
                                    console.log("[FileOn] Conversion progress:", file.name, Math.min(100, Math.floor(progress)), "%", status);
                                    nextProgressMilestone = (Math.floor(progress / 25) + 1) * 25;
                                }
                            });

                            console.log("[FileOn] Conversion finished:", file.name, "Extension:", extension, "Output format:", format);
                            progressStatus.textContent = `Conversion to ${format.toUpperCase()} completed!`;
                            progressBar.value = 100;
                            returnPanel.hidden = false;
                        } catch (error) {
                            console.error("[FileOn] Conversion failed:", file.name, "Extension:", extension, "MIME type:", file.type || "unknown", "Converter:", converter.id, "Output format:", format, "Error:", error);
                            progressStatus.textContent = `Conversion failed: ${error.message}`;
                            showError(
                                "Conversion failed",
                                "An error occurred while converting this file.",
                                error.message
                            );
                        } finally {
                            actionButtons.forEach(actionButton => {
                                actionButton.disabled = false;
                                actionButton.textContent = `Convert to ${actionButton.dataset.format.toUpperCase()}`;
                            });
                            console.log("[FileOn] File action buttons enabled:", file.name, actionButtons.length);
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

        transitionToFileList();
    }

    selectFiles.addEventListener("click", () => {
        console.log("[FileOn] File picker opened.");
        fileInput.click();
    });

    fileInput.addEventListener("change", () => {
        console.log("[FileOn] File picker selection received:", fileInput.files.length, "file(s).");
        handleFiles(fileInput.files);
    });

    fileUpload.addEventListener("dragover", event => {
        event.preventDefault();
        fileUpload.classList.add("drag-over");
        console.log("[FileOn] Upload drop zone state changed: drag-over.");
    });

    fileUpload.addEventListener("dragleave", event => {
        event.preventDefault();
        fileUpload.classList.remove("drag-over");
        console.log("[FileOn] Upload drop zone state changed: drag-over cleared.");
    });

    fileUpload.addEventListener("drop", event => {
        event.preventDefault();
        fileUpload.classList.remove("drag-over");

        console.log("[FileOn] Files dropped:", event.dataTransfer.files.length, "file(s).");
        handleFiles(event.dataTransfer.files);
    });

    returnHome.addEventListener("click", () => {
        console.log("[FileOn] Returning to upload interface.");
        queueManager.clear();
        batchGroups.clear();

        fileList.querySelectorAll(".file-info").forEach(fileInfo => fileInfo.remove());

        renderBatchGroups();

        fileList.hidden = true;
        fileList.classList.remove("fade-in");
        returnPanel.hidden = true;

        fileUpload.hidden = false;
        fileUpload.classList.remove("fade-out");
        converterHeader.classList.remove("fade-out");

        fileInput.value = "";
        console.log("[FileOn] Interface state restored: upload visible, file list and return panel hidden.");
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