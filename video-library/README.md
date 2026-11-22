# TopK — AI-Powered Video Discovery & Temporal Scene Retrieval System

<div align="center">
  <img src="public/branding/topk-logo.png" alt="TopK Logo" width="100" height="100" style="margin-bottom: 12px;" />
  <h1>TopK Video Asset Search</h1>
  <p><strong>Enterprise video retrieval and temporal scene segmentation platform powered by PostgreSQL, pgvector HNSW indexing, and multimodal vector similarity.</strong></p>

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

**TopK Video Search** is a high-performance temporal video discovery and clip retrieval platform designed to catalog, query, and export video assets at the individual scene level.

Instead of treating full-length videos as opaque black boxes, TopK segments each video asset into discrete temporal scenes (10–25s intervals) and embeds each scene into a **512-dimensional multimodal unit vector**:
- **Temporal Scene Segmentation**: Indexes visual subjects, camera actions, locations, shot types (wide, medium, close-up, aerial), and spoken dialogues per scene.
- **Sub-25ms Vector Retrieval**: Leverages PostgreSQL 16 + **pgvector** with Hierarchical Navigable Small World (**HNSW**) cosine distance indexing (`<=>`) to locate matching video moments across thousands of hours of video in milliseconds.
- **Continuous Timeline Scrubbing**: Slender interactive timeline track with millisecond-precision seeking, continuous scrub dragging, and discrete marker jumping that stays synchronized with the active scene card.
- **Dynamic Scene Clip & Bundle Export**:
  - **Single Scene Clip**: Download only the selected scene as an optimized `.mp4` clip (e.g. `VID-0342-Scene-2-ocean-view-driving.mp4`).
  - **Multi-Scene Bundle (ZIP)**: Select multiple scenes across the video to download an automated ZIP bundle containing individual scene clips and a structured `scenes-manifest.json` detailing timecodes and transcripts.
  - **Master Video Download**: Full resolution source asset download.
- **YouTube-Style Mobile Experience**: Decluttered mobile video player with zero focus rings, timecode display, and a settings gear popover for playback speeds (0.75x–2x) and audio mute, plus a slide-up `MobileVideoAskAISheet` with scenario suggestions.
- **100% Local & Open-Source**: Zero cloud dependency, no OpenAI API bills, running entirely on a local PostgreSQL + pgvector instance.

---

## 2. System Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│                        User Natural Language Query                     │
│            "Find the red sports car driving along coastal road"         │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                  Temporal Query & Intent Parser                        │
│  • Subject: "Car", "Sports car"     • Location: "Coastal", "Coast"     │
│  • Action: "Driving", "Cruising"    • Shot Type: "Wide", "Aerial"      │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                  ┌─────────────────┴─────────────────┐
                  ▼                                   ▼
┌───────────────────────────────────┐ ┌───────────────────────────────────┐
│     512-Dim Vector Generation     │ │      PostgreSQL + pgvector HNSW   │
│  • Temporal semantic projection   │ │  • SELECT * FROM video_scenes     │
│  • Unit-sphere L2 normalization   │ │  • ORDER BY embedding <=> $1      │
│  • Multi-feature cluster boost    │ │  • Sub-25ms cosine distance scan  │
└─────────────────┬─────────────────┘ └─────────────────┬─────────────────┘
                  │                                     │
                  └─────────────────┬───────────────────┘
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        Temporal Search Results                         │
│  • Video Library: Best-match Hero card with highlighted scene badges   │
│  • Video Player: Timeline track with synchronized orange scene dots    │
│  • Scene Carousel: Direct scene preview & one-click clip export        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Key Features

### 🎬 Temporal Scene Segmentation
Each video is segmented into semantic intervals with high-resolution poster frame thumbnails, exact timecodes (`00:12 – 00:28`), duration, descriptions, and semantic classification (subjects, actions, locations, shot framing).

### ⚡ PostgreSQL + pgvector HNSW Indexing
All scene vectors are indexed using `m = 16` and `ef_construction = 64` HNSW graphs in PostgreSQL, allowing logarithmic vector lookups that scale efficiently to massive archives.

### ⏱️ Dual-Mode Timeline Scrubbing
- **Continuous Scrub**: Drag or click anywhere on the timeline track to smoothly position the video playhead at that exact second.
- **Discrete Scene Jumps**: Click directly on any orange scene marker dot on the timeline or in the scene browser to seek immediately to that scene's start time and update the active badge.

### 📦 Smart Scene Clip Downloads
- Select a single scene in the carousel or drawer -> Header button transforms into **`Download Scene X Clip`**.
- Select multiple scenes -> Header button transforms into **`Download (X) Scenes`** and generates an automated ZIP archive with a `scenes-manifest.json` descriptor.
- Each scene card also features a direct 1-click download button.

### 📱 Responsive Mobile Architecture (< 768px)
- **Compact Mobile List View**: Single-line truncated metadata (`02:14 · 1080p · Campaign`) with zero text collision.
- **YouTube-Style Player Controls**: Clean play button (no blue outline) and timecode; playback rates (`0.75x`–`2x`) and mute toggle tucked inside a settings gear popover.
- **Mobile Slide-up Ask AI Drawer**: Slides up on tapping the floating `✨ Ask AI` button with interactive scenario suggestions, conversation history, and real-time pgvector search execution.

### 🔄 Unified Media Switcher
Quick-switch between **Images** (`http://localhost:3000/library`) and **Videos** (`http://localhost:3002/video-library`) with active orange icon badges and clean inactive white icons.

---

## 4. Database Schema

```sql
CREATE EXTENSION IF NOT EXISTS vector;

-- Parent Video Assets
CREATE TABLE IF NOT EXISTS videos (
  id TEXT PRIMARY KEY,
  file_name TEXT NOT NULL,
  title TEXT NOT NULL,
  video_url TEXT NOT NULL,
  thumbnail_url TEXT NOT NULL,
  category TEXT NOT NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',
  duration_seconds INTEGER NOT NULL,
  duration_formatted TEXT NOT NULL,
  width INTEGER NOT NULL,
  height INTEGER NOT NULL,
  resolution TEXT NOT NULL,
  frame_rate INTEGER DEFAULT 30,
  file_size TEXT NOT NULL,
  file_size_bytes BIGINT,
  file_format TEXT NOT NULL DEFAULT 'MP4',
  added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_favourite BOOLEAN DEFAULT FALSE,
  total_scenes_count INTEGER DEFAULT 0
);

-- Segmented Temporal Video Scenes (Indexed by pgvector)
CREATE TABLE IF NOT EXISTS video_scenes (
  id TEXT PRIMARY KEY,
  video_id TEXT REFERENCES videos(id) ON DELETE CASCADE,
  scene_number INTEGER NOT NULL,
  start_seconds REAL NOT NULL,
  end_seconds REAL NOT NULL,
  start_time_formatted TEXT NOT NULL,
  end_time_formatted TEXT NOT NULL,
  duration_seconds REAL NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  subjects TEXT[] NOT NULL DEFAULT '{}',
  actions TEXT[] NOT NULL DEFAULT '{}',
  locations TEXT[] NOT NULL DEFAULT '{}',
  shot_types TEXT[] NOT NULL DEFAULT '{}',
  tags TEXT[] NOT NULL DEFAULT '{}',
  thumbnail_url TEXT NOT NULL,
  transcript TEXT,
  embedding vector(512)
);

-- HNSW Vector Index for Instant Scene Cosine Similarity
CREATE INDEX IF NOT EXISTS idx_video_scenes_hnsw_cosine
ON video_scenes
USING hnsw (embedding vector_cosine_ops)
WITH (m = 16, ef_construction = 64);
```

---

## 5. Quick Start

### Prerequisites
- **Node.js** >= 20.x
- **PostgreSQL 16** with **pgvector** extension (or via Docker)

### 1. Database Setup via Docker
```bash
docker run -d \
  --name topk-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=topk_library \
  -p 5432:5432 \
  pgvector/pgvector:pg16
```

### 2. Install Dependencies
```bash
cd topk-video-library
npm install
```

### 3. Start Video Backend API (Port 3003)
```bash
PORT=3003 npm run server
```
*Automatically runs database migrations, seeds the 9 master videos and 64 segmented scenes, and builds the HNSW index.*

### 4. Start Video Frontend (Port 3002)
```bash
npx vite --port 3002 --host 0.0.0.0
```

Open `http://localhost:3002/video-library` in your browser.

---

## 6. Project Structure

```
topk-video-library/
├── docker-compose.yml           # PostgreSQL 16 + pgvector container definition
├── server/
│   ├── db.ts                    # PostgreSQL schema, connection pool & video/scene seeding
│   ├── embeddings.ts            # Multimodal 512-dim unit vector generator for video scenes
│   ├── index.ts                 # Express API server with pgvector scene search & filtering
│   └── server.mjs               # Bundled production backend server
├── public/
│   ├── assets/
│   │   ├── videos/              # Video assets (VID-0087.mp4 through VID-0904.mp4)
│   │   └── video-thumbnails/    # Segmented scene thumbnails for all 64 scenes
│   └── branding/                # TopK brand logos & icons
├── src/
│   ├── app/                     # React Router routes and main entrypoint
│   ├── components/
│   │   ├── ai-assistant/        # VideoAskAIPanel & MobileVideoAskAISheet
│   │   ├── layout/              # Sidebar, Header, MobileHeader & MobileBottomNav
│   │   └── video/               # VideoPlayer, VideoTimeline, SceneCard, SceneBrowser, VideoGrid
│   ├── context/                 # VideoLibraryContext (Search state, playback, scene selections)
│   ├── data/                    # Seed video assets and 64 segmented scene metadata
│   ├── features/video-search/   # Query parser & hybrid vector search engine
│   └── pages/                   # VideoLibraryPage & VideoDetailPage
├── package.json
└── vite.config.ts
```

---

## 7. License

Licensed under the [MIT License](https://opensource.org/licenses/MIT).
Commercial demo video assets curated under royalty-free licenses from Unsplash and Pexels.
