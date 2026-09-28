// DropLaunch — Media Generation Worker
// MOCK IMPLEMENTATION: Simulates AI image/video generation.
// Replace the mock functions with real AI API calls (e.g., Stability AI, Replicate, RunwayML)
// when you have decided on your AI media providers.

import { Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

type MediaJobData = {
  productId: string;
  assetId: string;
  type: 'CLEANED' | 'LIFESTYLE' | 'VIDEO';
  sourceImageUrl?: string;
  prompt?: string;
};

// Curated placeholder images from Unsplash to simulate lifestyle shots
const LIFESTYLE_PLACEHOLDERS = [
  'https://images.unsplash.com/photo-1485312830abe-9d0a06949b3b?w=800',
  'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=800',
  'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800',
  'https://images.unsplash.com/photo-1486401899868-0e435ed85128?w=800',
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
];

const CLEANED_PLACEHOLDER = 'https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?w=800';

/**
 * MOCK: Background removal / product isolation
 * Replace with: remove.bg API, Stability AI, or Replicate workflow
 */
async function mockCleanImage(_sourceUrl: string): Promise<string> {
  // Simulate 3-5s processing time
  await new Promise((r) => setTimeout(r, 3000 + Math.random() * 2000));
  return CLEANED_PLACEHOLDER;
}

/**
 * MOCK: Lifestyle image generation
 * Replace with: DALL-E 3 img2img, Stability AI ControlNet, or Replicate
 */
async function mockGenerateLifestyle(_sourceUrl: string, _prompt: string): Promise<string> {
  // Simulate 5-8s processing time
  await new Promise((r) => setTimeout(r, 5000 + Math.random() * 3000));
  const index = Math.floor(Math.random() * LIFESTYLE_PLACEHOLDERS.length);
  return LIFESTYLE_PLACEHOLDERS[index];
}

/**
 * MOCK: Video stitching
 * Replace with: RunwayML Gen-2, Pika Labs API, or FFmpeg pipeline
 */
async function mockGenerateVideo(): Promise<string> {
  // Simulate 10-15s processing time
  await new Promise((r) => setTimeout(r, 10000 + Math.random() * 5000));
  // Return a placeholder video URL
  return 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4';
}

async function processJob(job: Job<MediaJobData>): Promise<void> {
  const { productId, assetId, type, sourceImageUrl, prompt } = job.data;

  console.log(`[Media] Processing ${type} job for asset ${assetId}`);

  // Mark asset as processing
  await prisma.productAsset.update({
    where: { id: assetId },
    data: { status: 'PROCESSING' },
  });

  try {
    let resultUrl: string;

    switch (type) {
      case 'CLEANED':
        resultUrl = await mockCleanImage(sourceImageUrl || '');
        break;
      case 'LIFESTYLE':
        resultUrl = await mockGenerateLifestyle(
          sourceImageUrl || '',
          prompt || 'Product in a premium lifestyle setting'
        );
        break;
      case 'VIDEO':
        resultUrl = await mockGenerateVideo();
        break;
      default:
        throw new Error(`Unknown media job type: ${type}`);
    }

    // Update asset with result
    await prisma.productAsset.update({
      where: { id: assetId },
      data: {
        status: 'READY',
        url: resultUrl,
        thumbnailUrl: type !== 'VIDEO' ? resultUrl.replace('w=800', 'w=400') : undefined,
        updatedAt: new Date(),
      },
    });

    // Check if all assets for this product are done
    const pendingAssets = await prisma.productAsset.count({
      where: {
        productId,
        status: { in: ['PENDING', 'PROCESSING'] },
        type: { in: ['CLEANED', 'LIFESTYLE', 'VIDEO'] },
      },
    });

    if (pendingAssets === 0) {
      await prisma.product.update({
        where: { id: productId },
        data: { status: 'READY' },
      });
      console.log(`[Media] All assets complete for product ${productId}`);
    }

    console.log(`[Media] Completed ${type} job for asset ${assetId}`);
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    console.error(`[Media] Job failed for asset ${assetId}:`, error);

    await prisma.productAsset.update({
      where: { id: assetId },
      data: { status: 'ERROR' },
    });

    throw err;
  }
}

const worker = new Worker<MediaJobData>('media-gen', processJob, {
  connection,
  concurrency: 3,
});

worker.on('completed', (job) => {
  console.log(`[Media] Job ${job.id} completed`);
});

worker.on('failed', (job, err) => {
  console.error(`[Media] Job ${job?.id} failed:`, err.message);
});

console.log('[Media Worker] Started. Waiting for jobs...');

process.on('SIGTERM', async () => {
  await worker.close();
  await prisma.$disconnect();
  process.exit(0);
});
