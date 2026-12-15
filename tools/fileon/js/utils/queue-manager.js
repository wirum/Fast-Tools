export class QueueManager {
    constructor() {
        this.queue = [];
        this.isProcessing = false;
        this.isCancelled = false;
        this.onUpdate = null;
    }

    addFiles(files) {
        for (const task of files) {
            console.log("[FileOn] Queue entry:", task.file.name, "Extension:", task.file.name.split(".").pop().toLowerCase(), "MIME type:", task.file.type || "unknown", "Converter:", task.converter.id, "Output format:", task.format);
            this.queue.push({
                file: task.file,
                converter: task.converter,
                format: task.format,
                fileInfo: task.fileInfo,
                button: task.button,
                status: "pending",
                progress: 0,
                error: null,
                message: "Waiting..."
            });
        }
        this.notifyUpdate();
    }

    clear() {
        if (this.isProcessing) {
            console.warn("[FileOn] Queue clear ignored while processing.");
            return;
        }

        console.log("[FileOn] Queue cleared:", this.queue.length, "pending item(s).");
        this.queue = [];
        this.isCancelled = false;
        this.notifyUpdate();
    }

    cancelQueue() {
        console.warn("[FileOn] Queue cancellation requested.");
        this.isCancelled = true;
        this.notifyUpdate();
    }

    notifyUpdate() {
        if (this.onUpdate) {
            this.onUpdate(this.queue);
        }
    }

    async retryItem(item, convertFile) {
        if (this.isProcessing) {
            console.warn("[FileOn] Queue item retry ignored: queue is already processing.");
            return;
        }

        if (item.status !== "failed") {
            console.warn("[FileOn] Retry ignored: item is not failed.");
            return;
        }

        console.log("[FileOn] Retrying queue item:", item.file.name);

        item.status = "pending";
        item.progress = 0;
        item.error = null;
        item.message = "Waiting...";

        this.notifyUpdate();

        await this.processQueue(convertFile, item);
    }

    async processQueue(convertFile, targetItem = null) {
        if (typeof convertFile !== "function") {
            console.error("[FileOn] Queue processing aborted: invalid conversion callback.");
            return;
        }

        if (targetItem && !this.queue.includes(targetItem)) {
            console.error("[FileOn] Queue processing aborted: target item does not belong to this queue.");
            return;
        }

        if (this.isProcessing) {
            console.warn("[FileOn] Queue processing start ignored: queue is already processing.");
            return;
        }

        console.log("[FileOn] Queue processing started:", this.queue.length, "item(s).");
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
                console.log("[FileOn] Queue item started:", item.file.name, "Extension:", item.file.name.split(".").pop().toLowerCase(), "MIME type:", item.file.type || "unknown", "Converter:", item.converter.id, "Output format:", item.format);
                this.notifyUpdate();

                try {
                    let nextProgressMilestone = 25;

                    const output = await convertFile(item, (progress, status) => {
                        item.progress = progress;
                        item.message = status;
                        if (progress >= nextProgressMilestone) {
                            console.log("[FileOn] Queue item progress:", item.file.name, Math.min(100, Math.floor(progress)), "%", status);
                            nextProgressMilestone = (Math.floor(progress / 25) + 1) * 25;
                        }
                        this.notifyUpdate();
                    });
                    if (!(output instanceof Blob)) {
                        throw new Error("Conversion did not produce a valid output file.");
                    }

                    console.log("[FileOn] Queue output validated:", item.file.name, "Size:", output.size, "MIME type:", output.type || "unknown");

                    item.status = "completed";

                    item.progress = 100;
                    console.log("[FileOn] Queue item completed:", item.file.name, "Output format:", item.format);
                    this.notifyUpdate();
                } catch (error) {
                    item.status = "failed";
                    item.error = error instanceof Error ? error.message : String(error || "Unknown error");
                    console.error("[FileOn] Queue item failed:", item.file.name, "Extension:", item.file.name.split(".").pop().toLowerCase(), "MIME type:", item.file.type || "unknown", "Converter:", item.converter.id, "Output format:", item.format, "Error:", error);
                    this.notifyUpdate();
                }


            }
        } finally {
            this.isProcessing = false;
            this.notifyUpdate();
            console.log("[FileOn] Queue processing finished:", this.queue.length, "item(s); cancelled:", this.isCancelled);
        }
    }
}