import { Router, Request, Response } from 'express';
import storeRoutes from './store.routes';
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

// API routes
rootRouter.use('/api', storeRoutes);

export default rootRouter;
