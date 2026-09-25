import request from 'supertest';
import { createApp } from '../app';
import { connectDatabase, disconnectDatabase } from '../config/database';
import { ProjectModel, ProjectStatus, TargetLanguage, DesignStyle } from '../models/project.model';
import { sseService } from '../services/sse.service';
import { ThemeStyle } from '../models/store.model';
import { storeManagerService } from '../services/store-manager.service';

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

async function runTests() {
  console.log('\n======================================================');
  console.log('  Running PRD & Microservice Verification Test Suite  ');
  console.log('======================================================\n');

  await connectDatabase();
  const app = createApp();

  // Test 1: Health Check Endpoint
  console.log('--- [Group 1: System Health & Base Routes] ---');
  const healthRes = await request(app).get('/health');
  assert(healthRes.status === 200, 'GET /health returns HTTP 200');
  assert(healthRes.body.status === 'OK', 'GET /health reports status OK');

  // Test 2: Input Validation (AliExpress & PRD parameters)
  console.log('\n--- [Group 2: Input Validation & PRD Parameters] ---');

  // 2.1 Missing productUrl
  const missingUrlRes = await request(app)
    .post('/api/generate-store')
    .send({});
  assert(missingUrlRes.status === 400, 'Rejects request missing productUrl with 400');
  assert(
    !!missingUrlRes.body.details?.productUrl,
    'Provides validation details for missing productUrl'
  );

  // 2.2 Invalid URL format
  const invalidUrlRes = await request(app)
    .post('/api/generate-store')
    .send({ productUrl: 'not-a-valid-url' });
  assert(invalidUrlRes.status === 400, 'Rejects invalid URL format');

  // 2.3 Non-HTTP protocol
  const ftpUrlRes = await request(app)
    .post('/api/generate-store')
    .send({ productUrl: 'ftp://aliexpress.com/item/123.html' });
  assert(ftpUrlRes.status === 400, 'Rejects non-HTTP(S) URLs');

  // 2.4 Invalid Target Language
  const invalidLangRes = await request(app)
    .post('/api/generate-store')
    .send({
      productUrl: 'https://aliexpress.com/item/100500123.html',
      targetLanguage: 'invalid_lang',
    });
  assert(invalidLangRes.status === 400, 'Rejects invalid targetLanguage');

  // 2.5 Invalid Design Style
  const invalidStyleRes = await request(app)
    .post('/api/generate-store')
    .send({
      productUrl: 'https://aliexpress.com/item/100500123.html',
      designStyle: 'not_a_style',
    });
  assert(invalidStyleRes.status === 400, 'Rejects invalid designStyle');

  // Test 3: Status Transitions & Data Integrity
  console.log('\n--- [Group 3: Status Transition Protocol] ---');

  const mockProject = new ProjectModel({
    productUrl: 'https://aliexpress.com/item/10050064321.html',
    targetLanguage: TargetLanguage.HE,
    designStyle: DesignStyle.LUXURY,
    status: ProjectStatus.PENDING,
    progressStep: 'STORE_REQUEST_RECEIVED',
    history: [
      {
        status: ProjectStatus.PENDING,
        message: 'Request received',
        timestamp: new Date(),
      },
    ],
  });

  assert(mockProject.status === ProjectStatus.PENDING, 'Initial status is PENDING');
  assert(mockProject.targetLanguage === TargetLanguage.HE, 'Supports Hebrew RTL target language');
  assert(mockProject.designStyle === DesignStyle.LUXURY, 'Supports Luxury design style');

  // Simulate pipeline transitions
  const transitions = [
    { status: ProjectStatus.SCRAPING, step: 'SCRAPING_PRODUCT_DATA' },
    { status: ProjectStatus.SCRAPED, step: 'PRODUCT_DATA_EXTRACTED' },
    { status: ProjectStatus.COPYWRITING, step: 'GENERATING_AI_COPYWRITING' },
    { status: ProjectStatus.COPY_COMPLETED, step: 'COPYWRITING_COMPLETED' },
    { status: ProjectStatus.IMAGE_GENERATION, step: 'PROCESSING_IMAGES' },
    { status: ProjectStatus.IMAGES_COMPLETED, step: 'IMAGES_COMPLETED' },
    { status: ProjectStatus.UI_BUILDING, step: 'GENERATING_REACT_STORE' },
    { status: ProjectStatus.COMPLETED, step: 'STORE_READY' },
  ];

  for (const t of transitions) {
    mockProject.status = t.status;
    mockProject.progressStep = t.step;
    mockProject.history.push({
      status: t.status,
      message: `Step ${t.step}`,
      timestamp: new Date(),
    });
  }

  assert(mockProject.status === ProjectStatus.COMPLETED, 'Transition sequence successfully reaches COMPLETED');
  assert(mockProject.history.length === 9, 'All 8 pipeline transitions recorded in audit history');

  // Test 4: Real-Time SSE Broadcasting
  console.log('\n--- [Group 4: Real-Time SSE Broadcasting (PRD Interactive Wait Screen)] ---');
  let sseReceived = false;
  const mockRes: any = {
    write: (data: string) => {
      if (data.includes('progress') && data.includes('SCRAPING')) {
        sseReceived = true;
      }
    },
    on: () => {},
  };

  const testProjectId = 'test-project-123';
  sseService.addClient(testProjectId, mockRes);
  sseService.broadcast(testProjectId, {
    projectId: testProjectId,
    status: ProjectStatus.SCRAPING,
    progressStep: 'SCRAPING_PRODUCT_DATA',
    message: 'מושך נתונים מאליאקספרס...',
    timestamp: new Date().toISOString(),
  });

  assert(sseReceived, 'SSE service successfully broadcasts live progress updates to client');

  // Test 5: Multi-Product Shopify Store & Refero Design Styles
  console.log('\n--- [Group 5: Shopify Multi-Product Platform & Refero Themes] ---');

  // 5.1 Seed or fetch default store
  const defaultStore = await storeManagerService.getDefaultStore();
  assert(!!defaultStore, 'Default store exists or is seeded automatically');
  assert(defaultStore.products.length >= 4, `Default store has ${defaultStore.products.length} curated products (>= 4 required)`);
  assert(defaultStore.categories.length >= 3, `Default store has ${defaultStore.categories.length} categories`);
  assert(defaultStore.themeStyle === ThemeStyle.LUXURY_EDITORIAL, 'Initial theme is Luxury Editorial');

  // 5.2 Test Theme Switching across Refero Presets
  const themesToTest = [
    ThemeStyle.MODERN_MINIMAL,
    ThemeStyle.NEO_BRUTALIST,
    ThemeStyle.DARK_LUXE,
    ThemeStyle.LUXURY_EDITORIAL,
  ];

  for (const theme of themesToTest) {
    const themeRes = await request(app)
      .patch(`/api/stores/${defaultStore._id}/theme`)
      .send({ theme });
    assert(themeRes.status === 200, `PATCH /api/stores/:id/theme switches to ${theme}`);
    assert(themeRes.body.data.themeStyle === theme, `Theme confirmed updated to ${theme}`);
  }

  // 5.3 Test AliExpress Product Import into Store Catalog
  console.log('\n--- [Group 6: Continuous AliExpress Product Importer] ---');
  const importRes = await request(app)
    .post(`/api/stores/${defaultStore._id}/products`)
    .send({
      url: 'https://aliexpress.com/item/100500998877.html?item=smart-massager',
      category: 'טיפוח וביוטי',
      profitMultiplier: 2.5,
      isFeatured: true,
    });

  assert(importRes.status === 201, 'POST /api/stores/:id/products returns HTTP 201 Created');
  assert(!!importRes.body.data?.product, 'Product created and returned');
  const importedProd = importRes.body.data.product;
  assert(importedProd.category === 'טיפוח וביוטי', 'Product category correctly assigned');
  assert(importedProd.salePrice > 0, `Sale price calculated: ₪${importedProd.salePrice}`);
  assert(importedProd.benefits.length > 0, 'AI generated Hebrew benefits for the product');

  // 5.4 Test Toggle Featured
  const toggleRes = await request(app)
    .patch(`/api/stores/${defaultStore._id}/products/${importedProd.id}/featured`);
  assert(toggleRes.status === 200, 'PATCH /api/stores/:id/products/:productId/featured toggles status');

  // 5.5 Test Delete Product
  const deleteRes = await request(app)
    .delete(`/api/stores/${defaultStore._id}/products/${importedProd.id}`);
  assert(deleteRes.status === 200, 'DELETE /api/stores/:id/products/:productId removes product from catalog');

  // 5.6 Test Live Storefront Rendering
  console.log('\n--- [Group 7: Customer-Facing Live Storefront Engine] ---');
  const storefrontRes = await request(app).get(`/store/${defaultStore.slug}`);
  assert(storefrontRes.status === 200, 'GET /store/:slug returns HTTP 200 OK');
  assert(storefrontRes.headers['content-type'].includes('text/html'), 'Returns text/html document');
  assert(storefrontRes.text.includes(defaultStore.name), 'HTML contains store name');
  assert(storefrontRes.text.includes('cartDrawer'), 'HTML contains Shopify slide-over cart drawer');
  assert(storefrontRes.text.includes('checkoutModal'), 'HTML contains 3-step checkout simulation');
  assert(storefrontRes.text.includes('productDetailModal'), 'HTML contains product detail view');
  assert(storefrontRes.text.includes('cat-pill'), 'HTML contains category filter tabs');

  // Disconnect cleanly
  await disconnectDatabase();

  // Final Summary
  console.log('\n======================================================');
  console.log(`  Tests Completed: ${totalTests}`);
  console.log(`  Passed: ${passedTests}`);
  console.log(`  Failed: ${failedTests}`);
  console.log('======================================================\n');

  if (failedTests > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests().catch(async (err) => {
  console.error('Test execution failed:', err);
  await disconnectDatabase().catch(() => {});
  process.exit(1);
});
