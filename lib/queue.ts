import { Queue, Worker, QueueEvents } from 'bullmq';
import IORedis from 'ioredis';

const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

export const scraperQueue = new Queue('scraper', { connection });
export const mediaQueue = new Queue('media-gen', { connection });

export const QUEUE_NAMES = {
  SCRAPER: 'scraper',
  MEDIA: 'media-gen',
} as const;

export type ScrapeJobData = {
  productId: string;
  url: string;
  userId: string;
};

export type MediaJobData = {
  productId: string;
  assetId: string;
  type: 'CLEANED' | 'LIFESTYLE' | 'VIDEO';
  sourceImageUrl?: string;
  prompt?: string;
};

export function getConnection() {
  return connection;
}
