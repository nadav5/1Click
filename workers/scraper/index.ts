// DropLaunch — Scraper Worker
// Consumes jobs from the 'scraper' BullMQ queue.
// Uses Puppeteer to scrape supplier pages (AliExpress, CJ, etc.)

import { Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
import puppeteer, { Browser } from 'puppeteer';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

type ScrapeJobData = {
  productId: string;
  url: string;
  userId: string;
};

interface ScrapedData {
  title: string;
  description: string;
  images: string[];
  price: number | null;
  currency: string;
  rating: number | null;
  reviews: number | null;
  variations: Record<string, string[]>;
}

async function scrapeAliExpress(browser: Browser, url: string): Promise<ScrapedData> {
  const page = await browser.newPage();

  // Block images and fonts to speed up scraping
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    if (['image', 'font', 'stylesheet'].includes(req.resourceType())) {
      req.abort();
    } else {
      req.continue();
    }
  });

  await page.setUserAgent(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36'
  );

  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await new Promise((r) => setTimeout(r, 2000));

    const data = await page.evaluate(() => {
      // Title selectors for AliExpress
      const title =
        document.querySelector('[class*="product-title"] h1')?.textContent?.trim() ||
        document.querySelector('h1[class*="title"]')?.textContent?.trim() ||
        document.querySelector('h1')?.textContent?.trim() ||
        'Unknown Product';

      // Description
      const description =
        document.querySelector('[class*="product-description"]')?.textContent?.trim() ||
        document.querySelector('[class*="description"]')?.textContent?.trim() ||
        '';

      // Images from thumbnails or main slider
      const imgElements = document.querySelectorAll(
        '[class*="img-view"] img, [class*="product-image"] img, [class*="slider"] img'
      );
      const images: string[] = [];
      imgElements.forEach((img) => {
        const src = (img as HTMLImageElement).src || (img as HTMLImageElement).dataset.src;
        if (src && !src.includes('placeholder') && !images.includes(src)) {
          // Convert to high-res AliExpress images
          images.push(src.replace(/_\d+x\d+\.(jpg|png|webp)/, '.$1'));
        }
      });

      // Price
      const priceText =
        document.querySelector('[class*="product-price"]')?.textContent?.trim() ||
        document.querySelector('[data-pl="product-price"]')?.textContent?.trim() ||
        '';
      const priceMatch = priceText.match(/[\d.,]+/);
      const price = priceMatch ? parseFloat(priceMatch[0].replace(',', '.')) : null;

      // Rating
      const ratingText = document.querySelector('[class*="rating"]')?.textContent?.trim() || '';
      const ratingMatch = ratingText.match(/[\d.]+/);
      const rating = ratingMatch ? parseFloat(ratingMatch[0]) : null;

      // Reviews
      const reviewText =
        document.querySelector('[class*="review-count"]')?.textContent?.trim() ||
        document.querySelector('[class*="reviews"]')?.textContent?.trim() ||
        '';
      const reviewMatch = reviewText.match(/[\d,]+/);
      const reviews = reviewMatch ? parseInt(reviewMatch[0].replace(',', ''), 10) : null;

      return { title, description, images, price, rating, reviews };
    });

    await page.close();

    return {
      ...data,
      currency: 'USD',
      variations: {},
    };
  } catch (err) {
    await page.close();
    throw err;
  }
}

async function processJob(job: Job<ScrapeJobData>): Promise<void> {
  const { productId, url } = job.data;

  console.log(`[Scraper] Processing job ${job.id} for product ${productId}`);

  // Update status
  await prisma.product.update({
    where: { id: productId },
    data: { status: 'SCRAPING' },
  });

  await prisma.jobLog.updateMany({
    where: { productId, jobType: 'SCRAPE', status: 'QUEUED' },
    data: { status: 'PROCESSING', startedAt: new Date() },
  });

  const browser = await puppeteer.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
    ],
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
  });

  try {
    const scraped = await scrapeAliExpress(browser, url);

    // Save scraped data
    await prisma.product.update({
      where: { id: productId },
      data: {
        rawTitle: scraped.title,
        rawDescription: scraped.description,
        rawImages: scraped.images.slice(0, 10), // Limit to 10 images
        rawPrice: scraped.price ?? undefined,
        rawCurrency: scraped.currency,
        rawRating: scraped.rating ?? undefined,
        rawReviews: scraped.reviews ?? undefined,
        rawVariations: scraped.variations,
        status: 'COPY_PROCESSING',
        scrapedAt: new Date(),
      },
    });

    // Create ORIGINAL asset records for each scraped image
    if (scraped.images.length > 0) {
      await prisma.productAsset.createMany({
        data: scraped.images.slice(0, 10).map((url, i) => ({
          productId,
          type: 'ORIGINAL',
          status: 'READY',
          url,
          thumbnailUrl: url,
          sortOrder: i,
        })),
      });
    }

    // Mark job done
    await prisma.jobLog.updateMany({
      where: { productId, jobType: 'SCRAPE', status: 'PROCESSING' },
      data: { status: 'DONE', finishedAt: new Date() },
    });

    // Enqueue AI copy job (handled by Next.js API route on demand)
    console.log(`[Scraper] Completed job ${job.id}. Product ready for copy generation.`);
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    console.error(`[Scraper] Job ${job.id} failed:`, error);

    await prisma.product.update({
      where: { id: productId },
      data: { status: 'ERROR' },
    });

    await prisma.jobLog.updateMany({
      where: { productId, jobType: 'SCRAPE', status: 'PROCESSING' },
      data: { status: 'FAILED', error, finishedAt: new Date() },
    });

    throw err;
  } finally {
    await browser.close();
  }
}

// Start the worker
const worker = new Worker<ScrapeJobData>('scraper', processJob, {
  connection,
  concurrency: 2,
});

worker.on('completed', (job) => {
  console.log(`[Scraper] Job ${job.id} completed successfully`);
});

worker.on('failed', (job, err) => {
  console.error(`[Scraper] Job ${job?.id} failed:`, err.message);
});

console.log('[Scraper Worker] Started. Waiting for jobs...');

process.on('SIGTERM', async () => {
  await worker.close();
  await prisma.$disconnect();
  process.exit(0);
});
