import mongoose from 'mongoose';
import { config } from './env';

export async function connectDatabase(): Promise<void> {
  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(config.mongoUri);
    console.log(`[Worker DB] Connected to MongoDB: ${config.mongoUri}`);
  } catch (error) {
    console.error('[Worker DB] MongoDB connection error:', error);
    throw error;
  }
}

export async function disconnectDatabase(): Promise<void> {
  try {
    await mongoose.disconnect();
    console.log('[Worker DB] Disconnected from MongoDB');
  } catch (error) {
    console.error('[Worker DB] Disconnect error:', error);
  }
}
