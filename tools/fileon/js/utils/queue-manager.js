export class QueueManager {
    constructor() {
        this.queue = [];
        this.isProcessing = false;
        this.isCancelled = false;
        this.onUpdate = null;
    }

    addFiles(files) {
        for (const file of files) {
            this.queue.push({
                file: file,
                converter: task.converter,
                format: task.format,
                status: "pending",
                progress: 0,
                error: null
            });
        }
        this.notifyUpdate();
    }

    cancelQueue() {
        this.isCancelled = true;
        this.notifyUpdate();
    }

    notifyUpdate() {
        if (this.onUpdate) {
            this.onUpdate(this.queue);
        }
    }

    async processQueue(convertFile) {
        if (this.isProcessing) {
            return;
        }

        this.isProcessing = true;

        this.isCancelled = false;

        while (this.queue.some(item => item.status === "pending")) {
            const item = this.queue.find(item => item.status === "pending");

            if (this.isCancelled) {
                break;
            }

            if (!item) {
                break;
            }

            item.status = "processing";
            this.notifyUpdate();

            try {
                await convertFile(item, (progress, status) => {
                    item.progress = progress;
                    item.message = status;
                    this.notifyUpdate();
                });

                item.status = "completed";
                item.progress = 100;
                this.notifyUpdate();
            } catch (error) {
                item.status = "failed";
                item.error = error.message;
                this.notifyUpdate();
            }


        }

        this.isProcessing = false;
        this.notifyUpdate();
    }
}