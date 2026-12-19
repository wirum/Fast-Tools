import { addConversionLog } from "./conversion-report.js";

export class QueueManager {
    constructor() {
        this.queue = [];
        this.isProcessing = false;
        this.isCancelled = false;
        this.onUpdate = null;
    }

    addFiles(files) {
        for (const task of files) {
            this.queue.push({
                file: task.file,
                converter: task.converter,
                format: task.format,
                output: null,
                outputFilename: null,
                fileInfo: task.fileInfo,
                button: task.button,
                status: "pending",
                progress: 0,
                error: null,
                message: "Waiting...",
                attempts: 0
            });
        }
        this.notifyUpdate();
    }

    clear() {
        if (this.isProcessing) {
            console.warn("[FileOn][WARN] Queue clear ignored while processing.");
            return;
        }

        this.markPendingCancelled();
        this.queue = [];
        this.isCancelled = false;
        this.notifyUpdate();
    }

    cancelQueue() {
        console.info("[FileOn][INFO] Queue cancellation requested.");
        this.isCancelled = true;
        this.markPendingCancelled();
        this.notifyUpdate();
    }

    markPendingCancelled() {
        this.queue.filter(item => item.status === "pending").forEach(item => {
            item.status = "cancelled";
            item.message = "Cancelled";

            addConversionLog({
                level: "WARN",
                fileName: item.file.name,
                extension: item.file.name.split(".").pop().toLowerCase(),
                conversion: `${item.converter.id} → ${item.format}`,
                attempt: item.attempts,
                status: "CANCELLED",
                inputSize: item.file.size,
                details: "Conversion cancelled before processing"
            });

            console.info("[FileOn][INFO] File conversion final status:", item.file.name, "Extension:", item.file.name.split(".").pop().toLowerCase(), "Size:", item.file.size, "bytes", "Converter:", item.converter.id, "Output format:", item.format, "Status: CANCELLED", "Attempt:", item.attempts);
        });
    }

    markPendingFailed(error) {
        const message = error instanceof Error ? error.message : String(error || "Unknown error");

        this.queue.filter(item => item.status === "pending").forEach(item => {
            item.status = "failed";
            item.error = message;
            item.message = "Failed";
            console.error("[FileOn][ERROR] File conversion final status:", item.file.name, "Extension:", item.file.name.split(".").pop().toLowerCase(), "Size:", item.file.size, "bytes", "Converter:", item.converter.id, "Output format:", item.format, "Status: FAILED", "Attempt:", item.attempts, "Error:", message);
        });
        this.notifyUpdate();
    }

    notifyUpdate() {
        if (this.onUpdate) {
            this.onUpdate(this.queue);
        }
    }

    async retryItem(item, convertFile) {
        if (this.isProcessing) {
            console.warn("[FileOn][WARN] Queue item retry skipped: queue is already processing.");
            return;
        }

        if (item.status !== "failed") {
            console.warn("[FileOn][WARN] Retry skipped: item is not failed.");
            return;
        }

        console.info("[FileOn][INFO] Retrying file conversion:", item.file.name, "Extension:", item.file.name.split(".").pop().toLowerCase(), "Size:", item.file.size, "bytes", "Converter:", item.converter.id, "Output format:", item.format, "Previous attempts:", item.attempts);

        item.status = "pending";
        item.output = null;
        item.outputFilename = null;
        item.progress = 0; s
        item.error = null;
        item.message = "Waiting...";

        this.notifyUpdate();

        await this.processQueue(convertFile, item);
    }

    async processQueue(convertFile, targetItem = null) {
        if (typeof convertFile !== "function") {
            console.error("[FileOn][ERROR] Queue processing aborted: invalid conversion callback.");
            this.markPendingFailed(new Error("Invalid conversion callback."));
            return;
        }

        if (targetItem && !this.queue.includes(targetItem)) {
            console.error("[FileOn][ERROR] Queue processing aborted: target item does not belong to this queue.");
            return;
        }

        if (this.isProcessing) {
            console.warn("[FileOn][WARN] Queue processing start skipped: queue is already processing.");
            return;
        }

        console.info("[FileOn][INFO] Queue processing started:", this.queue.filter(item => item.status === "pending").length, "pending file(s).");
        this.isProcessing = true;

        this.isCancelled = false;

        try {
            while (targetItem ? targetItem.status === "pending" : this.queue.some(item => item.status === "pending")) {
                let item = targetItem;

                if (!item) {
                    item = this.queue.find(item => item.status === "pending");
                }

                if (this.isCancelled) {
                    break;
                }

                if (!item) {
                    break;
                }

                item.status = "processing";
                item.attempts++;

                addConversionLog({
                    level: "INFO",
                    fileName: item.file.name,
                    extension: item.file.name.split(".").pop().toLowerCase(),
                    conversion: `${item.converter.id} → ${item.format}`,
                    attempt: item.attempts,
                    status: "PROCESSING",
                    inputSize: item.file.size,
                    details: "Conversion started"
                });

                console.info("[FileOn][INFO] File conversion started:", item.file.name, "Extension:", item.file.name.split(".").pop().toLowerCase(), "Size:", item.file.size, "bytes", "Converter:", item.converter.id, "Output format:", item.format, "Attempt:", item.attempts);
                this.notifyUpdate();

                try {
                    const output = await convertFile(item, (progress, status) => {
                        item.progress = progress;
                        item.message = status;
                        this.notifyUpdate();
                    });
                    if (!output || !(output.blob instanceof Blob) || typeof output.filename !== "string" || !output.filename.trim()) {
                        throw new Error("Conversion did not produce a valid output file.");
                    }

                    item.output = output.blob;
                    item.outputFilename = output.filename;

                    item.status = "completed";
                    item.progress = 100;
                    item.message = "Completed";

                    addConversionLog({
                        level: "INFO",
                        fileName: item.file.name,
                        extension: item.file.name.split(".").pop().toLowerCase(),
                        conversion: `${item.converter.id} → ${item.format}`,
                        attempt: item.attempts,
                        status: "COMPLETED",
                        inputSize: item.file.size,
                        outputSize: output.blob.size,
                        details: "Conversion successful"
                    });

                    console.info("[FileOn][INFO] File conversion final status:", item.file.name, "Extension:", item.file.name.split(".").pop().toLowerCase(), "Size:", item.file.size, "bytes", "Output size:", output.blob.size, "bytes", "Converter:", item.converter.id, "Output format:", item.format, "Status: COMPLETED", "Attempt:", item.attempts);
                    this.notifyUpdate();
                } catch (error) {
                    item.status = "failed";
                    item.error = error instanceof Error ? error.message : String(error || "Unknown error");
                    item.message = "Failed";

                    addConversionLog({
                        level: "ERROR",
                        fileName: item.file.name,
                        extension: item.file.name.split(".").pop().toLowerCase(),
                        conversion: `${item.converter.id} → ${item.format}`,
                        attempt: item.attempts,
                        status: "FAILED",
                        inputSize: item.file.size,
                        details: item.error
                    });

                    console.error("[FileOn][ERROR] File conversion final status:", item.file.name, "Extension:", item.file.name.split(".").pop().toLowerCase(), "Size:", item.file.size, "bytes", "Converter:", item.converter.id, "Output format:", item.format, "Status: FAILED", "Attempt:", item.attempts, "Error:", item.error);
                    this.notifyUpdate();
                }

            }
        } finally {
            if (this.isCancelled) {
                this.markPendingCancelled();
            }
            this.isProcessing = false;
            this.notifyUpdate();
            console.info("[FileOn][INFO] Queue processing finished:", this.queue.length, "file(s)", "Completed:", this.queue.filter(item => item.status === "completed").length, "Failed:", this.queue.filter(item => item.status === "failed").length, "Cancelled:", this.queue.filter(item => item.status === "cancelled").length, "Pending:", this.queue.filter(item => item.status === "pending").length);
        }
    }
}