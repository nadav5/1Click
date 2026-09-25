import { Producer, Partitioners } from 'kafkajs';
import { kafkaClient } from '../config/kafka';
import { config } from '../config/env';

export interface StoreGenerationRequestPayload {
  projectId: string;
  productUrl: string;
  targetLanguage: string;
  designStyle: string;
  createdAt: string;
}

export class KafkaProducerService {
  private static instance: KafkaProducerService;
  private producer: Producer;
  private isConnected = false;

  private constructor() {
    this.producer = kafkaClient.producer({
      allowAutoTopicCreation: true,
      createPartitioner: Partitioners.LegacyPartitioner,
      transactionTimeout: 30000,
    });
  }

  public static getInstance(): KafkaProducerService {
    if (!KafkaProducerService.instance) {
      KafkaProducerService.instance = new KafkaProducerService();
    }
    return KafkaProducerService.instance;
  }

  public async connect(): Promise<void> {
    if (this.isConnected) return;
    try {
      await this.producer.connect();
      this.isConnected = true;
      console.log('[Kafka] Producer connected successfully');
    } catch (error) {
      console.error('[Kafka] Producer connection failed:', error);
      throw error;
    }
  }

  public async publishStoreGenerationRequest(payload: StoreGenerationRequestPayload): Promise<void> {
    if (!this.isConnected) {
      await this.connect();
    }

    const message = {
      key: payload.projectId,
      value: JSON.stringify(payload),
      headers: {
        eventType: 'StoreGenerationRequested',
        source: 'api-gateway',
      },
    };

    try {
      const recordMetadata = await this.producer.send({
        topic: config.kafka.topicStoreRequests,
        messages: [message],
      });
      console.log(
        `[Kafka] Published store generation request for projectId: ${payload.projectId} to topic: ${config.kafka.topicStoreRequests}`,
        recordMetadata
      );
    } catch (error) {
      console.error(`[Kafka] Failed to publish message for projectId ${payload.projectId}:`, error);
      throw error;
    }
  }

  public async disconnect(): Promise<void> {
    if (!this.isConnected) return;
    try {
      await this.producer.disconnect();
      this.isConnected = false;
      console.log('[Kafka] Producer disconnected');
    } catch (error) {
      console.error('[Kafka] Error disconnecting producer:', error);
    }
  }
}

export const kafkaProducerService = KafkaProducerService.getInstance();
