import { Router } from 'express';
import { storeController } from '../controllers/store.controller';

const router = Router();

// ==========================================
// Multi-Product Shopify Store Routes
// ==========================================
router.get('/stores/default', storeController.getDefaultStore.bind(storeController));
router.get('/stores/slug/:slug', storeController.getStoreBySlug.bind(storeController));
router.get('/stores/:id', storeController.getStoreById.bind(storeController));
router.patch('/stores/:id/theme', storeController.updateStoreTheme.bind(storeController));
router.post('/stores/:id/products', storeController.importProductToStore.bind(storeController));
router.delete('/stores/:id/products/:productId', storeController.deleteProductFromStore.bind(storeController));
router.patch('/stores/:id/products/:productId/featured', storeController.toggleProductFeatured.bind(storeController));
router.get('/stores/:id/preview', storeController.renderLiveStorefront.bind(storeController));

// ==========================================
// Single-Product Landing Pipeline Routes
// ==========================================
router.post('/generate-store', storeController.generateStore.bind(storeController));
router.get('/projects', storeController.listProjects.bind(storeController));
router.get('/projects/:id', storeController.getProjectStatus.bind(storeController));
router.get('/projects/:id/stream', storeController.streamProjectProgress.bind(storeController));
router.patch('/projects/:id/status', storeController.updateProjectStatus.bind(storeController));
router.get('/projects/:id/preview', storeController.previewStore.bind(storeController));
router.post('/projects/:id/customize', storeController.customizeStore.bind(storeController));
router.get('/projects/:id/export', storeController.exportStore.bind(storeController));

export default router;
