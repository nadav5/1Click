import { Kafka, logLevel, Partitioners } from 'kafkajs';
import { config } from './env';

export const kafkaClient = new Kafka({
  clientId: config.kafka.clientId,
  brokers: config.kafka.brokers,
  logLevel: logLevel.ERROR,
  retry: {
    initialRetryTime: 300,
    retries: 8,
  },
});

export const workerProducer = kafkaClient.producer({
  allowAutoTopicCreation: true,
  createPartitioner: Partitioners.LegacyPartitioner,
});

export const workerConsumer = kafkaClient.consumer({
  groupId: config.kafka.groupId,
});
