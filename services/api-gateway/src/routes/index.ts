import { Router, Request, Response } from 'express';
import storeRoutes from './store.routes';
import { storeController } from '../controllers/store.controller';
import mongoose from 'mongoose';

const rootRouter = Router();

// Health check endpoint
rootRouter.get('/health', (req: Request, res: Response) => {
  const mongoStatus = mongoose.connection.readyState === 1 ? 'UP' : 'DOWN';
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    services: {
      mongodb: mongoStatus,
    },
  });
});

// Live customer-facing storefront routes
rootRouter.get('/store/:slug/p/:productId', storeController.renderLiveStorefront.bind(storeController));
rootRouter.get('/store/:slug', storeController.renderLiveStorefront.bind(storeController));
rootRouter.get('/store', storeController.renderLiveStorefront.bind(storeController));

// API routes
rootRouter.use('/api', storeRoutes);

export default rootRouter;
