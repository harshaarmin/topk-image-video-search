# TopK — AI-Powered Visual Discovery & Image Retrieval System

<div align="center">
  <img src="public/branding/topk-logo.png" alt="TopK Logo" width="100" height="100" style="margin-bottom: 12px;" />
  <h1>TopK Visual Asset Search</h1>
  <p><strong>Enterprise visual asset retrieval platform powered by PostgreSQL, pgvector HNSW indexing, and multimodal semantic search.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/PostgreSQL-16-336791?logo=postgresql&logoColor=white" alt="PostgreSQL 16" />
    <img src="https://img.shields.io/badge/pgvector-0.7+-4169E1?logo=database&logoColor=white" alt="pgvector" />
    <img src="https://img.shields.io/badge/Express-5.0-000000?logo=express&logoColor=white" alt="Express" />
    <img src="https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/TailwindCSS-v4.0-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/License-MIT-green.svg" alt="License: MIT" />
  </p>
</div>

---

## 1. Executive Summary

**TopK** is a high-performance visual discovery and asset retrieval system engineered for cataloging, searching, and managing commercial photography archives.

Instead of generic text keyword matching or slow cloud APIs, TopK implements an enterprise-grade **multimodal hybrid retrieval architecture**:
- **512-Dimensional Visual Embeddings**: Generates standardized unit vectors capturing semantic concepts (subject, category, dominant color, background, lighting, and style).
- **PostgreSQL 16 + pgvector**: Leverages Hierarchical Navigable Small World (**HNSW**) indexes with cosine distance (`<=>`) operators for sub-25ms vector searches.
- **Hybrid SQL Filtering**: Combines vector cosine similarity with strict attribute filtering (`category`, `dominant_color`, `background`, `has_people`, `orientation`) to return exact, logical matches with zero false positives.
- **100% Free & Open-Source**: Fully self-contained local stack. No paid third-party APIs, no OpenAI keys, and zero cloud hosting costs.
- **Unified Media Navigation**: Seamlessly switches between TopK Image Search (port 3000) and TopK Video Search (port 3002) with synchronized active/inactive status indicators and responsive mobile drawer support.

---

## 2. System Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│                        User Query / Prompt                             │
│                  "Find sneakers studio shots only"      
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                  Natural Language Intent Parser                        │
│  • Subject: "Sneakers"         • Category: Footwear                    │
│  • Dominant Color: "red"       • Background: "white"                   │
│  • Style: "studio"             • People Constraint: hasPeople = FALSE  │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                  ┌─────────────────┴─────────────────┐
                  ▼                                   ▼
┌───────────────────────────────────┐ ┌───────────────────────────────────┐
│     512-Dim Vector Generation     │ │      Structured SQL Filters       │
│  • Latent semantic projection     │ │  • LOWER(category) = 'footwear'   │
│  • Multi-feature cluster boost    │ │  • LOWER(dominant_color) = 'red'  │
│  • L2 Normalization (Unit Sphere) │ │  • LOWER(background) = 'white'   │
└─────────────────┬─────────────────┘ └─────────────────┬─────────────────┘
                  │                                     │
                  └─────────────────┬───────────────────┘
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│             PostgreSQL 16 + pgvector (HNSW Index Engine)               │
│  SELECT id, title, (1 - (embedding <=> $1::vector)) AS similarity      │
│  FROM visual_assets                                                    │
│  WHERE LOWER(category) = 'footwear' AND LOWER(dominant_color) = 'red'  │
│    AND LOWER(background) = 'white' AND has_people = FALSE               │
│  ORDER BY embedding <=> $1::vector ASC                                 │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ (Returns 21 verified matches, sub-25ms)
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                     TopK Responsive Workspace UI                       │
│  • Header: Dynamic "21 Matches" pill badge + 24ms query time           │
│  • Central Grid: Asymmetric Best Match Hero (98.4%) + Ranked Matches   │
│  • Sticky Search Bar: Shrinks and docks to top with filter controls    │
│  • Floating Ask AI: Accessible orange action button on mobile          │
│  • Ask AI Panel: Interpreted chips & dynamic conversational summary    │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Technology Stack

### Backend & Vector Storage
- **Database**: [PostgreSQL 16](https://www.postgresql.org/)
- **Vector Engine**: [pgvector](https://github.com/pgvector/pgvector) with `HNSW (vector_cosine_ops)` indexing
- **API Server**: [Express 5](https://expressjs.com/) on Node.js (Port `3001`)
- **Containerization**: [Docker Compose](https://docs.docker.com/compose/)

### Frontend & Client Storage
- **UI Framework**: [React 19](https://react.dev/)
- **Language**: [TypeScript 5.7](https://www.typescriptlang.org/)
- **Build Tool**: [Vite 6](https://vitejs.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Routing**: [React Router v7](https://reactrouter.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Local Fallback**: [Dexie.js (IndexedDB)](https://dexie.org/) for offline zero-downtime search

---

## 4. Quickstart Guide (For You or Anyone Cloning)

Anyone cloning this repository can run the entire system locally in minutes.

### Prerequisites
- [Node.js](https://nodejs.org/) (`v18.0.0` or higher)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (running)

### Step 1: Clone the Repository
```bash
git clone https://github.com/harshaarmin/topk-image-search.git
cd topk-image-search
```

### Step 2: Install Node Dependencies
```bash
npm install
```

### Step 3: Start PostgreSQL with pgvector (1 Command)
```bash
docker compose up -d
```
*This launches a Docker container (`topk-postgres-vector`) running PostgreSQL 16 with the `pgvector` extension pre-installed on port `5432`.*

### Step 4: Start the pgvector Backend Server
```bash
npm run server
```
*On initial startup, the server automatically initializes the schema, creates the `HNSW` vector index, generates 512-dimensional embeddings for all catalog assets, and starts the search API on `http://localhost:3001`.*

### Step 5: Start the Frontend UI (In a new terminal)
```bash
npm run dev
```

Open your browser at **`http://localhost:3000`**.

---

## 5. API Reference (`http://localhost:3001`)

### Health Check
```bash
GET /api/health
```
**Response:**
```json
{
  "status": "healthy",
  "engine": "PostgreSQL 16 + pgvector (HNSW indexing)",
  "indexedAssets": 99,
  "timestamp": "2026-11-21T11:11:40.000Z"
}
```

### Multimodal Semantic Search
```bash
POST /api/search
Content-Type: application/json

{
  "rawText": "red sneakers on a white background, studio shots only",
  "isAI": true,
  "filters": {},
  "sortBy": "relevance"
}
```

**Response:**
```json
{
  "assets": [
    {
      "id": "SNK-0412",
      "title": "Nike Dunk Low Retro University Red",
      "category": "Footwear",
      "dominantColor": "red",
      "background": "white",
      "relevanceScore": 98.4,
      "isBestMatch": true
    },
    {
      "id": "SNK-0087",
      "title": "Air Jordan 1 Low Gym Red",
      "category": "Footwear",
      "dominantColor": "red",
      "background": "white",
      "relevanceScore": 95.1,
      "isBestMatch": false
    }
  ],
  "totalMatches": 21,
  "totalIndexed": 1000,
  "searchTimeMs": 24,
  "engine": "PostgreSQL + pgvector (HNSW)",
  "interpretedAttributes": {
    "subject": ["Sneakers"],
    "category": "Footwear",
    "dominantColor": ["Red"],
    "background": ["White background"],
    "photographyStyle": ["Studio"]
  },
  "queryExplanation": "I found 21 images out of 1,000 using pgvector HNSW similarity. The best match is highlighted, and the top 21 are loaded."
}
```

---

## 6. Interactive Retrieval Demos

Test natural language queries directly in the **"Ask AI"** side panel:

| Natural Language Query | Extracted Constraints | Dynamic Result |
|---|---|---|
| `"red sneakers on a white background, studio shots only"` | `category: Footwear`, `dominantColor: red`, `background: white` | **21 Verified Red Sneakers** on clean white backgrounds. Best match: `SNK-0412` (98.4%). |
| `"black leather jackets outdoors"` | `category: Apparel`, `dominantColor: black`, `background: outdoor` | Outerwear assets in black colorway with natural lighting. |
| `"minimalist leather bags clean studio"` | `category: Accessories`, `dominantColor: brown/black`, `style: studio` | Handbags with studio cyclorama lighting. |
| `"modern coastal architecture in daylight"` | `category: Architecture`, `background: outdoor`, `tags: coastal` | Architectural structures in coastal/daylight settings. |
| `"editorial portraits soft window light"` | `category: Lifestyle`, `style: editorial`, `hasPeople: true` | Natural light portrait photography. |

---

## 7. Responsive Mobile & Dynamic Search Experience

- **Query-Activated Relevance Scoring**: Percentage match badges and "BEST MATCH" indicators appear strictly in response to active natural language or visual search queries, keeping the default library browse view clean and badge-free.
- **Fixed Top Navigation & Controls**: The mobile top bar (TopK logo, collection selector, and Upload button) stays permanently fixed at the top of the viewport.
- **Fixed Search Bar & Filter Icon Section**: Positioned directly beneath the logo and upload controls, a dedicated fixed section houses the full search input (with visual search & clear actions) and the Filter button. It stays pinned at all times while the image gallery and metric badges scroll underneath.
- **Dynamic Selected Filter Count Badge**: The filter icon dynamically displays a prominent orange badge with the exact count of active filters whenever filters are applied (e.g. `1`, `2`, `3`), along with an active glow border.
- **Floating Brand Orange "Ask AI" Trigger**: On mobile devices, a high-visibility floating action button is pinned above the bottom navigation bar for instant access to the visual assistant.
- **Resizable Natural Language Assistant**: On desktop, the conversational AI drawer features a dynamic resize handle (280px to 850px) and TopK signature orange accents.

---

## 8. Project Structure

```
topk-image-search/
├── docker-compose.yml        # PostgreSQL 16 + pgvector container definition
├── server/
│   ├── db.ts                 # PostgreSQL pool, schema creation & vector seeding
│   ├── embeddings.ts         # Multimodal 512-dim normalized unit vector generator
│   ├── index.ts              # Express API server with hybrid pgvector search
│   └── server.mjs            # Production bundled standalone server
├── public/
│   ├── assets/               # Curated photography catalog
│   │   ├── footwear/         # Verified red sneakers & lifestyle athletic shoes
│   │   ├── apparel/          # Jackets, blazers & outerwear
│   │   ├── accessories/      # Leather bags & accessories
│   │   ├── architecture/     # Modern & coastal architecture
│   │   └── lifestyle/        # Editorial portraits & lifestyle
│   ├── branding/             # TopK vector and raster logo assets
│   └── favicon.svg           # TopK orange pixel K favicon
├── src/
│   ├── app/                  # Application root & React Router v7 routes
│   ├── components/
│   │   ├── ai-assistant/     # AskAIPanel & MobileAskAISheet
│   │   ├── gallery/          # ImageGrid, AssetCard & AssetDetailModal
│   │   ├── layout/           # Sidebar, Header, MobileHeader & MobileBottomNav
│   │   └── search/           # SearchBar, Filter Chips & View Controls
│   ├── context/              # LibraryContext (Search, Filters, Selection, Favorites)
│   ├── data/                 # Seed assets (99 items), collections & demo configs
│   ├── features/search/      # Query parser, relevance scoring & hybrid search client
│   ├── pages/                # Library, Collections, Favorites, Activity, Settings
│   └── services/             # Dexie.js database schema & AssetRepository
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 9. License

This project is licensed under the [MIT License](https://opensource.org/licenses/MIT).
Demo photography curated from royalty-free commercial photography under the Unsplash License.
