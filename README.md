# AI Dropshipping Store Generator - Phase 1 (Infrastructure & API Gateway)

An event-driven microservices SaaS platform that automatically generates high-converting React e-commerce stores from AliExpress product URLs.

---

## 🏗️ Architecture Overview

The system processes long-running AI pipelines (scraping, copywriting, image processing, UI generation) asynchronously using Apache Kafka and MongoDB:

```
[ Client / Postman ]
        │  POST /api/generate-store
        ▼
┌──────────────────────────────────────────────┐
│             API Gateway Service              │
│       (Node.js, Express, TypeScript)         │
└──────┬───────────────────────────────┬───────┘
       │                               │
       │ 1. Save Initial Project       │ 2. Publish Message
       ▼ (Status: PENDING)             ▼ (Topic: store-generation-requests)
┌─────────────────┐             ┌───────────────────────────────────┐
│     MongoDB     │             │           Apache Kafka            │
│  (Port: 27017)  │             │   (Port: 9092 / Zookeeper: 2181)  │
└─────────────────┘             └─────────────────┬─────────────────┘
                                                  │
                                                  ▼ (Future microservices)
                                        [ Scraper Service ]
                                        [ AI Copywriter Service ]
                                        [ AI Image Studio Service ]
                                        [ UI Builder Service ]
```

---

## 📦 Tech Stack (Phase 1)

- **Language & Runtime:** Node.js (v20+), TypeScript (ES2022)
- **Web Framework:** Express.js, Helmet, CORS, Morgan, Zod
- **Database & ODM:** MongoDB 7.0, Mongoose 8
- **Message Broker:** Apache Kafka 7.5.0 (Confluent), Zookeeper
- **Orchestration:** Docker Compose

---

## 🚀 Getting Started

### 1. Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running
- [Node.js](https://nodejs.org/) (v20 or higher recommended)
- `git`

### 2. Clone and Setup
```bash
# Clone the repository (if not already local)
cd c:/programming/Project/createWeb
```

### 3. Start the Infrastructure (Docker Compose)
Run the following command from the project root to spin up Zookeeper, Kafka, and MongoDB:

```bash
docker compose up -d
```

To verify that the containers are healthy:
```bash
docker compose ps
```

Services exposed on host:
- **Zookeeper:** `localhost:2181`
- **Kafka Broker:** `localhost:9092`
- **MongoDB:** `localhost:27017`

### 4. Configure & Start API Gateway

Navigate into the `services/api-gateway` directory:
```bash
cd services/api-gateway
```

Copy the environment variables template (already created as `.env` by default):
```bash
# Verify or edit .env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/dropship_store_db
KAFKA_CLIENT_ID=api-gateway
KAFKA_BROKERS=localhost:9092
KAFKA_TOPIC_STORE_REQUESTS=store-generation-requests
```

Install dependencies and start the development server:
```bash
npm install
npm run dev
```

For production build and start:
```bash
npm run build
npm start
```

---

## 📡 API Reference

### Health Check
Check Gateway and MongoDB connectivity.
```http
GET http://localhost:5000/health
```

**Response (`200 OK`):**
```json
{
  "status": "OK",
  "timestamp": "2026-09-25T10:00:00.000Z",
  "services": {
    "mongodb": "UP"
  }
}
```

---

### Request Store Generation
Accepts a product URL, stores the initial project in MongoDB with status `PENDING`, and publishes an event to Kafka topic `store-generation-requests`.

```http
POST http://localhost:5000/api/generate-store
Content-Type: application/json

{
  "productUrl": "https://www.aliexpress.com/item/1005006283921.html"
}
```

**Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Store generation request successfully queued",
  "data": {
    "projectId": "66f43...",
    "productUrl": "https://www.aliexpress.com/item/1005006283921.html",
    "status": "PENDING",
    "progressStep": "STORE_REQUEST_RECEIVED",
    "createdAt": "2026-09-25T10:00:00.000Z"
  }
}
```

---

### Get Project Status
Retrieves current project status and pipeline details.

```http
GET http://localhost:5000/api/projects/:id
```

**Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "_id": "66f43...",
    "productUrl": "https://www.aliexpress.com/item/1005006283921.html",
    "status": "PENDING",
    "progressStep": "STORE_REQUEST_RECEIVED",
    "history": [
      {
        "status": "PENDING",
        "message": "Store generation request received and queued",
        "timestamp": "2026-09-25T10:00:00.000Z"
      }
    ],
    "createdAt": "2026-09-25T10:00:00.000Z",
    "updatedAt": "2026-09-25T10:00:00.000Z"
  }
}
```

---

## 🗄️ Project Schema & Lifecycle

The `Project` model in MongoDB tracks the store generation lifecycle:

| Status | Description |
|---|---|
| `PENDING` | Request received and queued to Kafka topic `store-generation-requests`. |
| `SCRAPING` | Scraper Service is extracting product specs, description, and images. |
| `SCRAPED` | Product data successfully extracted and persisted. |
| `COPYWRITING` | AI Copywriter is generating brand identity, marketing angles, and FAQs. |
| `COPY_COMPLETED` | Copywriting assets saved. |
| `IMAGE_GENERATION` | AI Image Studio is removing backgrounds & creating lifestyle images. |
| `IMAGES_COMPLETED` | Visual assets saved. |
| `UI_BUILDING` | UI Builder Service is generating React AST and store code. |
| `COMPLETED` | Store generation finished and ready for preview / export. |
| `FAILED` | An error occurred at any stage with error details recorded in `error`. |
