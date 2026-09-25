import { connectDatabase, disconnectDatabase } from './config/database';
import { workerProducer, workerConsumer } from './config/kafka';
import { config } from './config/env';
import { pipelineOrchestrator, StartPipelinePayload } from './services/pipeline.orchestrator';

async function bootstrap() {
  console.log('='.repeat(60));
  console.log('  Starting AI Dropshipping Pipeline Worker Microservice  ');
  console.log('='.repeat(60));

  try {
    // 1. Database
    await connectDatabase();

    // 2. Kafka Producer
    await workerProducer.connect();
    console.log('[Worker] Kafka producer connected');

    // 3. Kafka Consumer
    await workerConsumer.connect();
    console.log('[Worker] Kafka consumer connected');

    await workerConsumer.subscribe({
      topic: config.kafka.topics.storeRequests,
      fromBeginning: false,
    });
    console.log(`[Worker] Subscribed to topic: ${config.kafka.topics.storeRequests}`);

    await workerConsumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        const rawValue = message.value?.toString();
        if (!rawValue) return;

        try {
          const payload: StartPipelinePayload = JSON.parse(rawValue);
          console.log(`[Worker] Received message from ${topic} [partition ${partition}]:`, payload.projectId);
          await pipelineOrchestrator.executePipeline(payload);
        } catch (err) {
          console.error('[Worker] Failed to parse or execute message:', err);
        }
      },
    });

    console.log('[Worker] Pipeline worker is listening for store generation events...\n');

    // Graceful shutdown
    const shutdown = async (signal: string) => {
      console.log(`\n[Worker] Received ${signal}. Shutting down worker...`);
      try {
        await workerConsumer.disconnect();
        await workerProducer.disconnect();
        await disconnectDatabase();
      } catch (err) {
        console.error('[Worker] Error during shutdown:', err);
      }
      process.exit(0);
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('[Worker] Fatal error starting worker:', error);
    process.exit(1);
  }
}

bootstrap();
