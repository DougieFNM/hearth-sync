/**
 * HearthSync Scraper Queue
 * BullMQ job queue for scheduled scraping jobs
 *
 * Note: Requires Redis running locally or via a hosted service.
 * In development, jobs can be triggered directly via the API.
 */

// Queue setup is deferred until Redis is configured
// For now, export a placeholder that can be replaced with BullMQ
import { ScraperEngine } from './ScraperEngine';

export interface QueueJob {
    id: string;
    data: {
        jobId: string;
        configId: string;
        targetUrl?: string;
        dryRun?: boolean;
    };
}

export class ScraperQueue {
    private static instance: ScraperQueue | null = null;

    static getInstance(): ScraperQueue {
        if (!ScraperQueue.instance) {
            ScraperQueue.instance = new ScraperQueue();
        }
        return ScraperQueue.instance;
    }

    /**
     * Add a scrape job to the queue
     * In production, this would use BullMQ:
     *
     * ```ts
     * import { Queue } from 'bullmq';
     * const queue = new Queue('scraper', { connection: { host: 'localhost', port: 6379 } });
     * await queue.add('scrape', { jobId, configId, dryRun });
     * ```
     */
    async add(jobId: string, configId: string, dryRun = false, targetUrl?: string): Promise<QueueJob> {
        console.log(`📋 Queued scrape job: ${jobId} for config ${configId}${targetUrl ? ` @ ${targetUrl}` : ''}`);

        // For development without Redis, execute directly in the background
        // In production, replace with BullMQ queue.add()

        // Asynchronously run the scraper engine so we don't block the API response
        ScraperEngine.run({ jobId, configId, dryRun, targetUrl }).catch(err => {
            console.error(`❌ Background scrape job ${jobId} failed:`, err);
        });

        return {
            id: jobId,
            data: { jobId, configId, dryRun, targetUrl },
        };
    }

    /**
     * Get queue status
     */
    async getStatus(): Promise<{
        waiting: number;
        active: number;
        completed: number;
        failed: number;
    }> {
        // Placeholder — in production, query BullMQ
        return { waiting: 0, active: 0, completed: 0, failed: 0 };
    }
}

export const scraperQueue = ScraperQueue.getInstance();
