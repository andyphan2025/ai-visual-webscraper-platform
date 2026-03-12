export class RateLimiter {
    private queue: Array<{
        task: () => Promise<any>;
        resolve: (value: any) => void;
        reject: (reason?: any) => void;
    }> = [];
    private isProcessing = false;
    private lastRequestTime = 0;
    private minIntervalMs: number;

    constructor(requestsPerMinute: number = 60) {
        this.minIntervalMs = (60 * 1000) / requestsPerMinute;
    }

    add<T>(task: () => Promise<T>): Promise<T> {
        return new Promise((resolve, reject) => {
            this.queue.push({ task, resolve, reject });
            this.processQueue();
        });
    }

    private async processQueue() {
        if (this.isProcessing || this.queue.length === 0) return;

        this.isProcessing = true;

        while (this.queue.length > 0) {
            const now = Date.now();
            const timeSinceLast = now - this.lastRequestTime;

            if (timeSinceLast < this.minIntervalMs) {
                await new Promise(resolve => setTimeout(resolve, this.minIntervalMs - timeSinceLast));
            }

            const item = this.queue.shift();
            if (!item) break;

            this.lastRequestTime = Date.now();

            try {
                const result = await item.task();
                item.resolve(result);
            } catch (error) {
                item.reject(error);
            }
        }

        this.isProcessing = false;
    }
}
