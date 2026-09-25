# Dropship AI Studio - Full Platform

An event-driven microservices SaaS platform that automatically transforms raw AliExpress product URLs into customized, high-converting, single-product React e-commerce stores using AI and Kafka event streaming.

---

## 🏗️ Architecture Overview

```
[ Dropship AI Studio Frontend (React + Vite) ]
        │
        │ 1. POST /api/generate-store (URL, Language, Style)
        ▼
┌────────────────────────────────────────────────────────┐
│                  API Gateway Service                   │
│          (Node.js, Express, TypeScript, SSE)           │
└────────────┬─────────────────────────────┬─────────────┘
             │                             │
             │ Save Initial (PENDING)      │ Publish Request
             ▼                             ▼
     ┌───────────────┐           ┌───────────────────┐
     │    MongoDB    │           │   Apache Kafka    │
     │ (Port: 27017) │           │   (Port: 9092)    │
     └───────▲───────┘           └─────────┬─────────┘
             │                             │
             │                             ▼ Topic: store-generation-requests
             │                   ┌───────────────────────────────┐
             │ Updates status    │       Pipeline Workers        │
             │ and assets        │   (Microservices A, B, C, D)  │
             │                   └─────────┬─────────────────────┘
             │                             │
             ├─────────────────────────────┼─► Service A: Scraper (extract specs & images)
             ├─────────────────────────────┼─► Service B: AI Copywriter (brand, hooks, FAQs)
             ├─────────────────────────────┼─► Service C: AI Image Studio (lifestyle & bg removal)
             └─────────────────────────────┴─► Service D: UI Builder (React store & live HTML)
                                                   │
                                                   ▼ Real-Time SSE Stream (/api/projects/:id/stream)
                                  [ Live Interactive Preview & Customization ]
```

---

## 🚀 One-Click Launch (Recommended)

To start the entire platform (Infrastructure, Gateway, Pipeline Workers, and Client Dashboard) in one click:

### Windows Explorer:
Double-click **[`start.bat`](file:///c:/programming/Project/createWeb/start.bat)** in the root directory.

### PowerShell:
```powershell
.\start.ps1
```

This will automatically:
1. Verify / start Docker Desktop.
2. Spin up MongoDB, Zookeeper, and Kafka containers.
3. Start the API Gateway on port `5000`.
4. Start the Pipeline Workers (Kafka consumers for Services A, B, C, D).
5. Start the React Client Dashboard on port `5173`.
6. Open your browser to `http://localhost:5173`!

---

## 🛑 One-Click Shutdown

Double-click **[`stop.bat`](file:///c:/programming/Project/createWeb/stop.bat)** or run `.\stop.ps1`.
This cleanly terminates all background microservices, frontend windows, and Docker containers.

---

## 📦 System Components

### 1. `client/` (Frontend React Dashboard)
- **Framework:** React 19, Vite, Tailwind CSS, Lucide Icons.
- **Store Form:** AliExpress URL input with quick sample links, Target Language selector (עברית RTL / English LTR), and Design Style selector (Minimalist, Direct-Response, Luxury, Modern).
- **Interactive Wait Screen:** Connected via Server-Sent Events (SSE) to `/api/projects/:id/stream` showing live progress across all 4 pipeline stages.
- **Live Preview:** Sandboxed iframe rendering the generated store with desktop/mobile device switcher.
- **AI Customization Co-Pilot:** Input box allowing real-time prompt adjustments ("תשנה את הכפתורים לכתום", "תוסיף עוד ביקורות").
- **Code Export:** 1-click Download HTML and Copy React component code.

### 2. `services/api-gateway/` (API Gateway)
- **Framework:** Express, TypeScript, Mongoose, KafkaJS.
- **Routes:**
  - `POST /api/generate-store`: Accepts `{ productUrl, targetLanguage, designStyle }`, validates with Zod, saves to MongoDB, produces to Kafka.
  - `GET /api/projects`: Lists recent projects.
  - `GET /api/projects/:id`: Retrieves project details and status.
  - `GET /api/projects/:id/stream`: Server-Sent Events (SSE) endpoint for real-time progress push.
  - `GET /api/projects/:id/preview`: Returns rendered HTML of the store for iframe embedding.
  - `POST /api/projects/:id/customize`: Handles prompt tweaks.
  - `GET /api/projects/:id/export`: Exports full React and HTML code.
  - `GET /health`: Health-check endpoint.

### 3. `services/pipeline-worker/` (AI Pipeline Microservices)
- **Service A (Scraper Service):** Extracts product title, pricing, specs, and high-res images with anti-bot resilience.
- **Service B (AI Copywriter Service):** Generates brand name, emotional hooks, pain-vs-solution copy, and FAQs in Hebrew or English. Supports OpenAI API key via `.env` or built-in generative marketing engine.
- **Service C (AI Image Studio Service):** Organizes and synthesizes Hero, Lifestyle, and Before/After visual comparison assets.
- **Service D (UI Builder Service):** Implements the **Master Prompt** architecture, producing a conversion-optimized React store with countdown urgency, reviews, trust badges, and sticky mobile purchase bar.

---

## 🧪 Automated Verification Test Suites

To verify all components independently:

```bash
# 1. Test API Gateway & PRD requirements (33 tests)
cd services/api-gateway
npm test

# 2. Test End-to-End Pipeline Services A, B, C, D (20 tests)
cd services/pipeline-worker
npm test

# 3. Test React Client build
cd client
npm run build
```
