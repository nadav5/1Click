import { Router } from 'express';
import { storeController } from '../controllers/store.controller';

const router = Router();

// Store generation pipeline
router.post('/generate-store', storeController.generateStore.bind(storeController));
router.get('/projects/:id', storeController.getProjectStatus.bind(storeController));
router.get('/projects/:id/stream', storeController.streamProjectProgress.bind(storeController));
router.patch('/projects/:id/status', storeController.updateProjectStatus.bind(storeController));

export default router;
