import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/dropship_store_db',
  kafka: {
    clientId: process.env.KAFKA_CLIENT_ID || 'api-gateway',
    brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(',').map((b) => b.trim()),
    topicStoreRequests: process.env.KAFKA_TOPIC_STORE_REQUESTS || 'store-generation-requests',
  },
};
