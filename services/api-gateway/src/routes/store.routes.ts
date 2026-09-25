import { Router } from 'express';
import { storeController } from '../controllers/store.controller';

const router = Router();

router.post('/generate-store', storeController.generateStore.bind(storeController));
router.get('/projects/:id', storeController.getProjectStatus.bind(storeController));

export default router;
