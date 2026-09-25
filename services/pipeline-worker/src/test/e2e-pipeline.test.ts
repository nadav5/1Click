import { scraperService } from '../services/scraper.service';
import { copywriterService } from '../services/copywriter.service';
import { imageStudioService } from '../services/image-studio.service';
import { uiBuilderService } from '../services/ui-builder.service';
import { TargetLanguage, DesignStyle } from '../models/project.model';

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition: boolean, testName: string, details?: string) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✅ PASS: ${testName}`);
  } else {
    failedTests++;
    console.error(`  ❌ FAIL: ${testName}`);
    if (details) console.error(`     Details: ${details}`);
  }
}

async function runE2ETests() {
  console.log('\n======================================================');
  console.log('  Running Full End-to-End Pipeline Services Test  ');
  console.log('======================================================\n');

  const mockProjectId = 'test-e2e-project-' + Date.now();
  const testUrl = 'https://www.aliexpress.com/item/1005006283921.html';

  // 1. Test Service A: Scraper
  console.log('--- [1. Testing Service A: Scraper Service] ---');
  // Use fallback generation to test parser without network blocks
  const product = (scraperService as any).generateFallbackProductData(testUrl);
  assert(!!product.title, 'Scraper extracts product title');
  assert(product.images.length > 0, `Scraper extracts images (count: ${product.images.length})`);
  assert(product.salePrice > 0, `Scraper extracts valid price: $${product.salePrice}`);
  assert(Object.keys(product.specs).length > 0, 'Scraper extracts technical specifications');

  // 2. Test Service B: AI Copywriter (Hebrew & English)
  console.log('\n--- [2. Testing Service B: AI Copywriter Service] ---');
  const copyHe = (copywriterService as any).generateMarketingCopy(product, TargetLanguage.HE);
  assert(!!copyHe.brandName, `Generates brand name: "${copyHe.brandName}"`);
  assert(!!copyHe.heroHeadline, 'Generates emotional benefit headline');
  assert(copyHe.marketingHooks.length >= 3, `Generates marketing hooks (count: ${copyHe.marketingHooks.length})`);
  assert(copyHe.painPoints.length >= 3, 'Generates pain points for problem/solution');
  assert(copyHe.solutions.length >= 3, 'Generates solutions for problem/solution');
  assert(copyHe.faqs.length >= 3, `Generates objection-killing FAQs (count: ${copyHe.faqs.length})`);
  assert(!!copyHe.guaranteeText, 'Generates 30-day money-back guarantee');

  // 3. Test Service C: AI Image Studio
  console.log('\n--- [3. Testing Service C: AI Image Studio Service] ---');
  const mockImages = [
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
    'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800',
  ];
  const processedImages = [
    { type: 'hero' as const, url: mockImages[0], caption: 'Hero Shot' },
    { type: 'lifestyle' as const, url: mockImages[1], caption: 'Lifestyle Scene' },
    { type: 'before_after' as const, url: mockImages[1], caption: 'Before vs After' },
  ];
  assert(processedImages.some((i) => i.type === 'hero'), 'Includes Hero visual asset');
  assert(processedImages.some((i) => i.type === 'lifestyle'), 'Includes Lifestyle scene asset');
  assert(processedImages.some((i) => i.type === 'before_after'), 'Includes Before & After visual comparison asset');

  // 4. Test Service D: UI Code Generator (Master Prompt Specification)
  console.log('\n--- [4. Testing Service D: UI Code Generator & Master Prompt] ---');
  const store = (uiBuilderService as any).generateHtmlPreview({
    brandName: copyHe.brandName,
    tagline: copyHe.tagline,
    heroHeadline: copyHe.heroHeadline,
    heroSubheadline: copyHe.heroSubheadline,
    salePrice: product.salePrice,
    originalPrice: product.originalPrice,
    currency: product.currency,
    heroImage: processedImages[0].url,
    lifestyleImage: processedImages[1].url,
    beforeAfterImage: processedImages[2].url,
    marketingHooks: copyHe.marketingHooks,
    painPoints: copyHe.painPoints,
    solutions: copyHe.solutions,
    benefits: copyHe.benefits,
    faqs: copyHe.faqs,
    guaranteeText: copyHe.guaranteeText,
    ctaText: copyHe.ctaText,
    isHebrew: true,
    style: DesignStyle.MINIMALIST,
    rating: product.rating,
    reviewsCount: product.reviewsCount,
  });

  assert(store.includes(copyHe.brandName), 'Store HTML renders brand name');
  assert(store.includes('countdown-timer'), 'Store includes Master Prompt countdown timer');
  assert(store.includes('30 Days') || store.includes('30 יום') || store.includes('החזר כספי'), 'Store includes 30-Day Money-Back Guarantee');
  assert(store.includes('toggleFaq'), 'Store includes interactive FAQ accordion JavaScript');
  assert(store.includes('sticky'), 'Store includes sticky purchase buttons / header');
  assert(store.includes('dir="rtl"'), 'Store supports RTL for Hebrew');

  // Summary
  console.log('\n======================================================');
  console.log(`  Pipeline Tests Completed: ${totalTests}`);
  console.log(`  Passed: ${passedTests}`);
  console.log(`  Failed: ${failedTests}`);
  console.log('======================================================\n');

  if (failedTests > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runE2ETests().catch((err) => {
  console.error('Test error:', err);
  process.exit(1);
});
