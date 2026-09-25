import { Router } from 'express';
import { storeController } from '../controllers/store.controller';

const router = Router();

// Store generation pipeline
router.post('/generate-store', storeController.generateStore.bind(storeController));
router.get('/projects', storeController.listProjects.bind(storeController));
router.get('/projects/:id', storeController.getProjectStatus.bind(storeController));
router.get('/projects/:id/stream', storeController.streamProjectProgress.bind(storeController));
router.patch('/projects/:id/status', storeController.updateProjectStatus.bind(storeController));
router.get('/projects/:id/preview', storeController.previewStore.bind(storeController));
router.post('/projects/:id/customize', storeController.customizeStore.bind(storeController));
router.get('/projects/:id/export', storeController.exportStore.bind(storeController));

export default router;
