import { createApp } from './app';
import { config } from './config/env';
import { connectDatabase, disconnectDatabase } from './config/database';
import { kafkaProducerService } from './services/kafka.producer';
import http from 'http';

async function bootstrap() {
  console.log('='.repeat(50));
  console.log(`Starting API Gateway in [${config.nodeEnv}] mode...`);
  console.log('='.repeat(50));

  try {
    // 1. Connect to Database
    await connectDatabase();

    // 2. Connect Kafka Producer
    await kafkaProducerService.connect();

    // 3. Start HTTP Server
    const app = createApp();
    const server = http.createServer(app);

    server.listen(config.port, () => {
      console.log(`[API Gateway] Server running at http://localhost:${config.port}`);
      console.log(`[API Gateway] Health check available at http://localhost:${config.port}/health`);
      console.log(`[API Gateway] POST endpoint available at http://localhost:${config.port}/api/generate-store`);
    });

    // Graceful Shutdown
    const gracefulShutdown = async (signal: string) => {
      console.log(`\n[API Gateway] Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        console.log('[API Gateway] HTTP server closed.');
        await kafkaProducerService.disconnect();
        await disconnectDatabase();
        process.exit(0);
      });

      // Force exit after 10s timeout
      setTimeout(() => {
        console.error('[API Gateway] Forceful shutdown due to timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  } catch (error) {
    console.error('[API Gateway] Fatal startup error:', error);
    process.exit(1);
  }
}

bootstrap();
