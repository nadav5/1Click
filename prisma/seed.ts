import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create demo user
  const user = await prisma.user.upsert({
    where: { email: 'demo@droplaunch.com' },
    update: {},
    create: {
      email: 'demo@droplaunch.com',
      name: 'Demo User',
      subscription: {
        create: {
          tier: 'pro',
          status: 'active',
        },
      },
    },
  });

  console.log('Created user:', user.email);

  // Create a sample product in READY state
  const product = await prisma.product.upsert({
    where: { id: 'demo-product-01' },
    update: {},
    create: {
      id: 'demo-product-01',
      userId: user.id,
      sourceUrl: 'https://www.aliexpress.com/item/sample.html',
      status: 'READY',
      rawTitle: 'Luxury Minimalist Ceramic Watch Men Women Waterproof',
      rawDescription: 'High quality ceramic watch with sapphire glass...',
      rawImages: [
        'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800',
        'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800',
      ],
      rawPrice: 28.5,
      rawCurrency: 'USD',
      rawRating: 4.7,
      rawReviews: 1240,
      generatedTitle: 'The Minimalist Ceramic Watch — Timeless Precision for the Modern Professional',
      generatedDescription: 'Most watches scream for attention. This one earns it.\n\nCrafted from aerospace-grade ceramic, the surface stays scratch-free through daily wear. The sapphire crystal glass gives you an undistorted view of a Swiss-inspired movement — accurate to ±10 seconds per month.\n\nWhether you are closing a deal in a boardroom or navigating a Saturday market, this watch does exactly what a watch should do: tell time, beautifully.',
      bulletPoints: [
        'Aerospace-grade ceramic case — virtually unscratchable',
        'Anti-reflective sapphire crystal glass',
        '50M water resistance — shower, swim, live',
        'Ultra-slim 8.2mm profile fits under any shirt cuff',
        'Available in midnight black, ivory white, and slate grey',
      ],
      scrapedAt: new Date(),
      generatedAt: new Date(),
      assets: {
        create: [
          {
            type: 'ORIGINAL',
            status: 'READY',
            url: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800',
            thumbnailUrl: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=400',
            sortOrder: 0,
          },
          {
            type: 'ORIGINAL',
            status: 'READY',
            url: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800',
            thumbnailUrl: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=400',
            sortOrder: 1,
          },
          {
            type: 'CLEANED',
            status: 'READY',
            url: 'https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?w=800',
            thumbnailUrl: 'https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?w=400',
            prompt: 'Product isolated on pure white background',
            sortOrder: 2,
          },
          {
            type: 'LIFESTYLE',
            status: 'READY',
            url: 'https://images.unsplash.com/photo-1485312830abe-9d0a06949b3b?w=800',
            thumbnailUrl: 'https://images.unsplash.com/photo-1485312830abe-9d0a06949b3b?w=400',
            prompt: 'Minimalist ceramic watch placed on a luxury walnut desk beside a leather notebook',
            sortOrder: 3,
          },
          {
            type: 'LIFESTYLE',
            status: 'READY',
            url: 'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=800',
            thumbnailUrl: 'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=400',
            prompt: 'Watch on wrist of person in linen shirt, morning light, editorial style',
            sortOrder: 4,
          },
          {
            type: 'VIDEO',
            status: 'PROCESSING',
            url: null,
            sortOrder: 5,
          },
        ],
      },
    },
  });

  console.log('Created demo product:', product.id);
  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
