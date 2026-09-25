import dotenv from 'dotenv';

dotenv.config();

export const config = {
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/dropship_store_db',
  kafka: {
    clientId: process.env.KAFKA_CLIENT_ID || 'pipeline-worker',
    brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(',').map((b) => b.trim()),
    groupId: process.env.KAFKA_GROUP_ID || 'pipeline-worker-group',
    topics: {
      storeRequests: process.env.KAFKA_TOPIC_STORE_REQUESTS || 'store-generation-requests',
      scrapeCompleted: process.env.KAFKA_TOPIC_SCRAPE_COMPLETED || 'store-scrape-completed',
      copyCompleted: process.env.KAFKA_TOPIC_COPY_COMPLETED || 'store-copy-completed',
      imagesCompleted: process.env.KAFKA_TOPIC_IMAGES_COMPLETED || 'store-images-completed',
      uiCompleted: process.env.KAFKA_TOPIC_UI_COMPLETED || 'store-ui-completed',
    },
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    model: process.env.OPENAI_MODEL || 'gpt-4o',
  },
  gatewayUrl: process.env.GATEWAY_URL || 'http://localhost:5000',
};
