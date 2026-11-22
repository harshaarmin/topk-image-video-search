# TopK — Unified Multimodal Image Discovery & Video Scene Retrieval System

<div align="center">
  <img src="public/branding/topk-logo.png" alt="TopK Logo" width="100" height="100" style="margin-bottom: 12px;" />
  <h1>TopK Visual & Temporal Asset Search</h1>
  <p><strong>Enterprise unified multimodal visual discovery and temporal video scene retrieval platform powered by PostgreSQL 16, pgvector HNSW indexing, and client-side single-page routing.</strong></p>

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

**TopK** is an enterprise-grade multimodal visual discovery and temporal video scene retrieval engine designed for indexing, exploring, and exporting massive photography archives and video footage collections.

This repository unifies both **TopK Image Discovery** and **TopK Video Temporal Scene Retrieval** into a single, cohesive codebase with **internal client-side routing** (`/library` ↔ `/video-library`), requiring **only one frontend port** and **one backend API server**—with zero port jumping or external redirects.

### Core Capabilities:
- **512-Dimensional Visual & Temporal Embeddings**: Standardized unit vectors capturing visual subjects, categories, lighting, camera actions, locations, shot framings, and dialogue transcripts.
- **Sub-25ms PostgreSQL 16 + pgvector HNSW Retrieval**: Hierarchical Navigable Small World graphs (`<=>` cosine distance scan) enable instantaneous similarity queries across thousands of images and hours of video scenes.
- **Continuous Timeline Scrubbing & Marker Jumping**: Continuous mouse drag seeking across the entire video runtime with discrete jumps to matching scenes marked in TopK brand orange (`#FF8A24`).
- **Selective Scene Clip & Bundle Export**:
  - **Single Scene Clip**: Download only the selected scene as an optimized standalone `.mp4` clip (e.g., `VID-0342-Scene-2-ocean-view-driving.mp4`).
  - **Multi-Scene Bundle (ZIP)**: Select multiple scenes across a video to export an automated ZIP archive containing MP4 scene clips and an automated `scenes-manifest.json` descriptor.
  - **Master Video Download**: Full-resolution source asset download.
- **Unified Top Dropdown Switcher**: Top dropdown button (`[ 🖼️ Images ▾ ]` / `[ 🎬 Videos ▾ ]`) seamlessly routes between Image Search and Video Search within the same tab via React Router.
- **Permanent Sticky Controls**: The top header bar (with the `Upload` button) and the full search bar remain permanently pinned at `sticky top-0` during scroll across both desktop and mobile viewports.
- **YouTube-Style Mobile Experience**: Clean player controls without focus rings, timecode display, settings gear popover for playback speed (`0.75x`–`2x`) and mute toggle, and single-line truncated list view with zero text collision.
- **100% Free & Open-Source**: Fully self-contained local stack. Zero third-party cloud dependencies, no paid OpenAI API keys, and zero cloud hosting costs.

---

## 2. Unified System Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│                        User Natural Language Query                     │
│               "Red sports car driving along coastal road"              │
│               "Nike sneakers on white studio background"               │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                  Multimodal Query & Intent Parser                      │
│  • Subject: "Sports car" / "Sneakers"  • Style: "Studio" / "Cinematic" │
│  • Action: "Driving" / "Cruising"      • Location: "Coastal road"      │
│  • Attributes: category, color, background, shot type, has_people      │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                  ┌─────────────────┴─────────────────┐
                  ▼                                   ▼
┌───────────────────────────────────┐ ┌───────────────────────────────────┐
│     512-Dim Vector Generation     │ │      Structured SQL Filters       │
│  • Latent semantic projection     │ │  • category = 'footwear'          │
│  • Unit-sphere L2 normalization   │ │  • dominant_color = 'red'         │
│  • Multi-feature cluster boost    │ │  • duration / resolution filters  │
└─────────────────┬─────────────────┘ └─────────────────┬─────────────────┘
                  │                                     │
                  └─────────────────┬───────────────────┘
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                  PostgreSQL 16 + pgvector HNSW Engine                  │
│       • assets_embedding_hnsw_idx: 512-dim Cosine Distance Scan         │
│       • scenes_embedding_hnsw_idx: 512-dim Cosine Distance Scan        │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                   Unified Client Viewport (/library)                   │
│  • Top Dropdown Switcher: [ 🖼️ Images ▾ ] ⇄ [ 🎬 Videos ▾ ]            │
│  • Sticky Header: TopK Logo + Switcher + Upload Button (Sticky Top-0)  │
│  • Sticky Search Bar: Search input + pgvector latency badge (Sticky)   │
│  • Visual Discovery Grid: Best-match badges & interactive asset modal  │
│  • Video Scene Browser: Interactive timeline dots & selective export   │
│  • Interactive Ask AI Copilot: Desktop side-by-side & mobile drawer    │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Key Modules

### 🖼️ 1. Image Discovery Engine (`/library`)
- **Sub-25ms Hybrid Queries**: Combines structured filters (category, color, background, orientation) with 512-dimensional CLIP cosine similarity in one SQL query.
- **Interactive Ask AI Copilot**: Side-by-side refinement assistant with predefined discovery prompts (`"Studio portraits with amber glow"`, `"Brutalist modern architecture"`).
- **Batch Management**: Bulk selection, collection organization, asset detail inspections, and instant high-resolution downloads.

### 🎬 2. Video Temporal Scene Retrieval Engine (`/video-library`)
- **Sub-Shot Scene Segmentation**: Decomposes videos temporally into individual semantic scenes (10–25s intervals) with timestamps, confidence scores, and transcripts.
- **Dual-Mode Timeline Scrubbing**:
  - **Continuous Scrub**: Drag or click anywhere on the timeline track to position the video playhead at that exact second.
  - **Discrete Scene Jumps**: Click directly on any orange scene marker dot on the timeline to seek immediately to that scene's start time and update the active scene card.
- **Selective Scene Clip Downloads**:
  - **Single Scene Clip**: Instant extraction and download of the active scene clip (`VID-0342-Scene-1-Coastal-road-wide-shot.mp4`).
  - **Multi-Scene ZIP Export**: Bundle multiple selected scenes into an automated ZIP archive (`VID-0342-selected-scenes-bundle.zip`) containing individual MP4 scene clips and an automated `scenes-manifest.json` descriptor.

### 🔄 3. Unified Cross-Platform Navigation
- **Single-App Client Routing**: Switch between Images (`/library`) and Videos (`/video-library`) via React Router without page reloads or external port redirects.
- **De-cluttered Header**: Completely removed redundant library dropdowns, maximizing viewport space for visual asset exploration.
- **Persistent Sticky Pinned Header & Search**: Top header (with permanent `Upload` button) and the full search bar remain sticky at `top-0` upon scroll across desktop and mobile.
- **Mobile Optimizations (< 768px)**:
  - Single-line truncated list view metadata (`02:14 · 1080p · Campaign`) with zero text collision.
  - YouTube-style player controls without focus rings, timecode display, and settings gear popover for playback rate (`0.75x`–`2x`) and mute toggle.
  - Slide-up `MobileVideoAskAISheet` with scenario suggestions and interactive vector search.

---

## 4. Directory Structure

```
topk-image-video-search/
├── index.html                      # HTML5 entrypoint with dark theme & meta viewport
├── package.json                    # Single unified dependencies & scripts
├── vite.config.ts                  # Vite 6 config with /api proxy to port 3001
├── tsconfig.json                   # Strict TypeScript compiler options
├── docker-compose.yml              # Local PostgreSQL 16 + pgvector container
├── public/                         # Static assets served at root
│   ├── topk-logo.png               # TopK brand logo
│   ├── favicon.svg                 # SVG favicon
│   └── assets/                     # Media catalog
│       ├── footwear/               # Commercial product photography
│       ├── apparel/                # Fashion & apparel photography
│       ├── accessories/            # Luxury accessories photography
│       ├── architecture/           # Architecture & interior photography
│       ├── lifestyle/              # Lifestyle photography
│       ├── portraits/              # Studio portraits
│       ├── videos/                 # MP4 video assets (VID-0087.mp4 .. VID-0904.mp4)
│       └── video-thumbnails/       # Extracted poster frames & scene thumbnails
├── server/                         # Unified Node.js Express backend
│   ├── index.ts                    # Server source with pgvector vector queries
│   ├── db.ts                       # PostgreSQL connection pool & schema init
│   ├── embeddings.ts               # 512-dim vector generation & cosine calculations
│   └── server.mjs                  # Compiled ES module backend server (Port 3001)
└── src/                            # React 19 + TypeScript frontend
    ├── main.tsx                    # React DOM entrypoint
    ├── index.css                   # Tailwind CSS v4 styling rules
    ├── app/
    │   ├── App.tsx                 # Root layout with Library & VideoLibrary providers
    │   └── router.tsx              # React Router: /library, /video-library, /collections...
    ├── components/
    │   ├── layout/                 # Header, MobileHeader, Sidebar, MobileBottomNav
    │   ├── gallery/                # ImageGrid, AssetCard, AssetDetailModal
    │   ├── video/                  # VideoGrid, VideoCard, VideoTimeline, SceneBrowser...
    │   ├── player/                 # CustomVideoPlayer, VideoSettingsPopover
    │   ├── search/                 # SearchBar & filters for Image Library
    │   ├── ai-assistant/           # AskAIPanel & VideoAskAIPanel
    │   └── upload/                 # UploadModal
    ├── context/                    # LibraryContext & VideoLibraryContext
    ├── data/                       # Seed assets, seed videos, and scene metadata
    ├── features/                   # Intent parsers & hybrid retrieval engines
    ├── services/                   # Database client & IndexedDB caching
    └── types/                      # TypeScript definitions (Asset, Video, Scene)
```

---

## 5. Quick Start Guide

### Prerequisites
- **Node.js**: `v20.x` or later
- **npm**: `v10.x` or later
- **PostgreSQL 16** with `pgvector` extension (optional; deterministic fallback engine is included)

### 1. Installation
Clone the repository and install all dependencies in one command:

```bash
git clone https://github.com/harshaarmin/topk-image-video-search.git
cd topk-image-video-search
npm install
```

### 2. Launch Local Database (Optional)
If running a live PostgreSQL instance with `pgvector`:

```bash
docker-compose up -d
```

### 3. Start the API Server
Start the unified Express API server (serves both image and video pgvector endpoints on port `3001`):

```bash
npm run server
```

*Output:*
```
🚀 TopK pgvector API server running on http://localhost:3001
✅ Connected to PostgreSQL 16 with pgvector extension
✅ Assets & Video Scenes tables verified and indexed with HNSW
```

### 4. Start the Frontend Development Server
In a separate terminal, launch the Vite development server:

```bash
npm run dev
```

*Output:*
```
  VITE v6.2.1  ready in 280 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

Open your browser to:
- **Image Library**: [http://localhost:3000/library](http://localhost:3000/library)
- **Video Library**: [http://localhost:3000/video-library](http://localhost:3000/video-library)

Click the **`[ 🖼️ Images ▾ ]`** or **`[ 🎬 Videos ▾ ]`** top dropdown switcher to navigate instantly between libraries.

---

## 6. Unified REST API Reference

The backend server runs on port `3001` and handles both media modalities:

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/health` | `GET` | Service status, PostgreSQL connection, and catalog asset counts |
| `/api/search` | `POST` | Image vector similarity search + hybrid attribute SQL filters |
| `/api/videos` | `GET` | List all indexed video assets with scene counts and durations |
| `/api/videos/:videoId` | `GET` | Retrieve complete video asset metadata with all segmented scenes |
| `/api/videos/:videoId/scenes` | `GET` | Retrieve temporal scene intervals, timestamps, and transcripts |
| `/api/videos/:videoId/favorite` | `POST` | Toggle favorite state for a video asset |
| `/api/video-search` | `POST` | Temporal scene retrieval matching natural language queries |

---

## 7. License

Distributed under the **MIT License**. See `LICENSE` for details.
