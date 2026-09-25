import request from 'supertest';
import { createApp } from '../app';
import { ProjectModel, ProjectStatus, TargetLanguage, DesignStyle } from '../models/project.model';
import { sseService } from '../services/sse.service';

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
      productUrl: 'https://www.aliexpress.com/item/1005006283921.html',
      targetLanguage: 'klingon',
    });
  assert(invalidLangRes.status === 400, 'Rejects unsupported targetLanguage');

  // 2.5 Invalid Design Style
  const invalidStyleRes = await request(app)
    .post('/api/generate-store')
    .send({
      productUrl: 'https://www.aliexpress.com/item/1005006283921.html',
      designStyle: 'gothic',
    });
  assert(invalidStyleRes.status === 400, 'Rejects unsupported designStyle');

  // Test 3: PRD Schema & Data Model Validation
  console.log('\n--- [Group 3: MongoDB Schema & Pipeline Stages] ---');

  // Verify ProjectStatus enum covers the 4 backend pipeline services from PRD
  const statuses = Object.values(ProjectStatus);
  assert(statuses.includes(ProjectStatus.PENDING), 'Schema has PENDING status');
  assert(statuses.includes(ProjectStatus.SCRAPING), 'Schema tracks Service A (Scraping)');
  assert(statuses.includes(ProjectStatus.COPYWRITING), 'Schema tracks Service B (AI Copywriter)');
  assert(statuses.includes(ProjectStatus.IMAGE_GENERATION), 'Schema tracks Service C (AI Image Studio)');
  assert(statuses.includes(ProjectStatus.UI_BUILDING), 'Schema tracks Service D (UI Code Generator)');
  assert(statuses.includes(ProjectStatus.COMPLETED), 'Schema tracks COMPLETED state');
  assert(statuses.includes(ProjectStatus.FAILED), 'Schema tracks FAILED state');

  // Verify languages and styles from PRD
  assert(Object.values(TargetLanguage).includes(TargetLanguage.HE), 'Supports Hebrew targetLanguage (PRD requirement)');
  assert(Object.values(TargetLanguage).includes(TargetLanguage.EN), 'Supports English targetLanguage (PRD requirement)');
  assert(Object.values(DesignStyle).includes(DesignStyle.MINIMALIST), 'Supports Minimalist design style');
  assert(Object.values(DesignStyle).includes(DesignStyle.AGGRESSIVE), 'Supports Aggressive design style');
  assert(Object.values(DesignStyle).includes(DesignStyle.LUXURY), 'Supports Luxury design style');

  // Verify Schema fields on ProjectModel
  const schemaPaths = Object.keys(ProjectModel.schema.paths);
  const expectedFields = [
    'productUrl',
    'targetLanguage',
    'designStyle',
    'status',
    'progressStep',
    'rawProductData',
    'copyData',
    'imageAssets',
    'generatedStoreCode',
    'customizationHistory',
    'history',
    'error',
  ];

  expectedFields.forEach((field) => {
    assert(schemaPaths.includes(field), `Project schema contains field: ${field}`);
  });

  // Test 4: Real-time SSE Service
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

runTests().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
