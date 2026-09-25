import { Kafka, logLevel } from 'kafkajs';
import { config } from './env';

export const kafkaClient = new Kafka({
  clientId: config.kafka.clientId,
  brokers: config.kafka.brokers,
  logLevel: config.nodeEnv === 'development' ? logLevel.INFO : logLevel.ERROR,
  retry: {
    initialRetryTime: 300,
    retries: 8,
  },
});
