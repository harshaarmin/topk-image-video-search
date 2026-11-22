# TopK AI — Unified Multimodal Image Discovery & Video Scene Retrieval Engine

[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL_16-336791?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![pgvector](https://img.shields.io/badge/Vector_Engine-pgvector_HNSW-FF6F00?logo=databricks&logoColor=white)](https://github.com/pgvector/pgvector)
[![Vite](https://img.shields.io/badge/Bundler-Vite_6-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/Frontend-React_18_TypeScript-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Styles-Tailwind_CSS_v3-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

An enterprise-grade multimodal visual and temporal video search platform powered by **PostgreSQL**, **pgvector**, **HNSW indexing**, and natural language vector embeddings. 

This repository consolidates both **TopK Image Discovery** and **TopK Video Temporal Scene Retrieval** into a unified monorepo with cross-navigational switching, sub-25ms vector search, timeline scrubbing, and selective multi-scene clip exports.

---

## 🏛️ Monorepo Architecture

```mermaid
flowchart TD
    subgraph Client ["Client Layer (Desktop & Mobile Responsive)"]
        UI_Img["TopK Image Library\n(Port 3000)"]
        UI_Vid["TopK Video Library\n(Port 3002)"]
        Switcher["Unified Media Switcher\n(Active Orange #FF8A24 / Inactive White)"]
        UI_Img <--> Switcher <--> UI_Vid
    end

    subgraph APIs ["Express 4.x REST Services"]
        API_Img["Image Vector Search Service\n(Port 3001)"]
        API_Vid["Video & Scene Retrieval Service\n(Port 3003)"]
    end

    subgraph DB ["PostgreSQL 16 + pgvector"]
        PG[(topk_library Database)]
        IDX_Img["assets_embedding_hnsw_idx\n(512-dim HNSW Cosine Index)"]
        IDX_Vid["scenes_embedding_hnsw_idx\n(512-dim HNSW Cosine Index)"]
        PG --> IDX_Img
        PG --> IDX_Vid
    end

    UI_Img -->|Hybrid SQL + Cosine Search| API_Img
    UI_Vid -->|Temporal Scene Matching & Embeddings| API_Vid
    API_Img --> PG
    API_Vid --> PG
```

---

## 🚀 Key Modules & Capabilities

### 1. Image Discovery Engine (`image-library/`)
- **Sub-25ms Vector Queries**: Combines structured metadata filters (aspect ratio, resolution, dominant color, category) with 512-dimensional CLIP cosine similarity in a single query.
- **Natural Language Parsing**: Automatically interprets multi-faceted queries (e.g., *"red sneakers in motion on city street"* or *"fashion model in black dress"*).
- **Interactive Ask AI Copilot**: Side-by-side search refinement assistant on desktop and slide-over `MobileAskAISheet` on mobile devices.
- **Batch Operations**: Bulk selection, collection organization, asset detail inspections, and instant high-res crop downloads.

### 2. Video Temporal Scene Retrieval Engine (`video-library/`)
- **Sub-Shot Scene Segmentation**: Analyzes videos temporally into individual semantic scenes with independent timestamps, confidence scores, and transcripts.
- **Context-Aware Timeline Display**:
  - **Default Mode**: Clean, subtle gray playback timeline with full video details and dialogue transcripts.
  - **Queried Mode**: Dynamically activates high-visibility TopK orange (`#FF8A24`) scene markers corresponding to query matches.
- **Continuous Scrubbing & Direct Scene Jump**: Smooth, real-time scrubbing across the entire video duration while retaining instant jump capability when clicking specific scene markers.
- **Selective Scene Clip Downloads**:
  - **Single Scene Download**: Instant extraction and download of the active scene clip (`VID-0342-Scene-1-Coastal-road-wide-shot.mp4`).
  - **Multi-Scene ZIP Export**: Bundle multiple selected scenes into an archive (`VID-0342-selected-scenes-bundle.zip`) containing all MP4 scene clips and an automated `manifest.json`.
- **YouTube-Style Controls**: Integrated gear/settings popover supporting multi-speed playback (0.75x, 1x, 1.25x, 1.5x, 2x) and audio mute toggles.
- **Mobile Optimized**: Bottom drawer `MobileVideoAskAISheet` and clean single-line truncation in mobile list view with zero text collision.

### 3. Unified Cross-Platform Navigation & Sticky Controls
- **Top Dropdown Switcher**: Persistent dropdown switcher button (`[ 🖼️ Images ▾ ]` / `[ 🎬 Videos ▾ ]`) seamlessly toggling libraries on desktop and mobile.
- **Sticky Pinned Header & Search**: Top header (with permanent `Upload` button) and the full search bar remain sticky at `top-0` upon scroll across desktop and mobile.
- **De-cluttered Header**: Completely removed redundant library dropdowns, maximizing viewport space for visual asset exploration.
- Fully synchronized ports and deep links between visual libraries (`http://localhost:3000` and `http://localhost:3002`).

---

## 📊 Port Allocation & Directory Structure

| Service | Port | Directory | Tech Stack |
| :--- | :--- | :--- | :--- |
| **Image Frontend** | `3000` | [`image-library/`](./image-library) | React 18, Vite 6, Tailwind CSS, Lucide Icons |
| **Image API Server** | `3001` | [`image-library/server/`](./image-library/server) | Node.js, Express, pg, pgvector |
| **Video Frontend** | `3002` | [`video-library/`](./video-library) | React 18, Vite 6, Tailwind CSS, JSZip |
| **Video API Server** | `3003` | [`video-library/server/`](./video-library/server) | Node.js, Express, pg, pgvector |
| **PostgreSQL Database** | `5432` | Root Docker | PostgreSQL 16 + pgvector |

```
topk-image-video-search/
├── docker-compose.yml             # Single-command PostgreSQL + pgvector setup
├── package.json                   # Monorepo workspace configuration & root scripts
├── README.md                      # Unified documentation portal
│
├── image-library/                 # TopK Image Discovery Project
│   ├── public/                    # High-res image catalog assets
│   ├── server/                    # Express API with pgvector cosine distance queries
│   ├── src/                       # React components, Ask AI panel, filters & gallery
│   ├── vite.config.ts             # Port 3000 config
│   └── package.json
│
└── video-library/                 # TopK Video Scene Retrieval Project
    ├── public/assets/             # Curated video catalog (MP4s, scene thumbnails)
    ├── server/                    # Temporal scene retrieval API with pgvector
    ├── src/                       # Video player, timeline scrub, scene cards & modals
    ├── vite.config.ts             # Port 3002 config
    └── package.json
```

---

## ⚡ Quickstart Guide

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18.0 or higher)
- [Docker](https://www.docker.com/) and Docker Compose

### 2. Clone the Repository
```bash
git clone https://github.com/harshaarmin/topk-image-video-search.git
cd topk-image-video-search
```

### 3. Start PostgreSQL with pgvector
Launch the containerized database:
```bash
docker compose up -d
```

### 4. Install Dependencies
Install dependencies for both projects simultaneously using the monorepo root script:
```bash
npm run install:all
```

### 5. Launch the Applications

#### Option A: Run Image Library (Port 3000 & 3001)
```bash
# Terminal 1: Image Backend Server
npm run server:image

# Terminal 2: Image Frontend
npm run dev:image
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

#### Option B: Run Video Library (Port 3002 & 3003)
```bash
# Terminal 1: Video Backend Server
npm run server:video

# Terminal 2: Video Frontend
npm run dev:video
```
Open [http://localhost:3002](http://localhost:3002) in your browser.

---

## 🗄️ Database Schema & Vector Indexing

The platform uses PostgreSQL 16 with the `pgvector` extension to deliver real-time vector search using Hierarchical Navigable Small World (HNSW) graphs.

### Image Assets Table
```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS assets (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    filename VARCHAR(255) NOT NULL,
    category VARCHAR(64),
    aspect_ratio VARCHAR(32),
    width INTEGER,
    height INTEGER,
    dominant_color VARCHAR(32),
    tags TEXT[],
    embedding vector(512),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS assets_embedding_hnsw_idx 
ON assets USING hnsw (embedding vector_cosine_ops)
WITH (m = 16, ef_construction = 64);
```

### Video Scenes Table
```sql
CREATE TABLE IF NOT EXISTS video_scenes (
    id VARCHAR(64) PRIMARY KEY,
    video_id VARCHAR(64) REFERENCES videos(id) ON DELETE CASCADE,
    scene_index INTEGER NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    start_time_seconds NUMERIC(8,2) NOT NULL,
    end_time_seconds NUMERIC(8,2) NOT NULL,
    duration_seconds NUMERIC(8,2) NOT NULL,
    thumbnail_path VARCHAR(255),
    tags TEXT[],
    embedding vector(512),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS scenes_embedding_hnsw_idx 
ON video_scenes USING hnsw (embedding vector_cosine_ops)
WITH (m = 16, ef_construction = 64);
```

### Vector Cosine Search Query Example
```sql
SELECT 
    id, 
    video_id, 
    scene_index, 
    title, 
    start_time_seconds, 
    end_time_seconds,
    1 - (embedding <=> $1::vector) AS similarity_score
FROM video_scenes
WHERE (embedding <=> $1::vector) < 0.35
ORDER BY embedding <=> $1::vector ASC
LIMIT 10;
```

---

## 🔗 Related Standalone Repositories

If you prefer to clone or deploy either service independently, each project is also maintained as a standalone repository:

- 🖼️ **Image Library**: [https://github.com/harshaarmin/topk-image-search.git](https://github.com/harshaarmin/topk-image-search.git)
- 🎬 **Video Library**: [https://github.com/harshaarmin/topk-video-search.git](https://github.com/harshaarmin/topk-video-search.git)
- 🚀 **Combined Monorepo**: [https://github.com/harshaarmin/topk-image-video-search.git](https://github.com/harshaarmin/topk-image-video-search.git)

---

## 📄 License
This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
