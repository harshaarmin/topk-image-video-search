# TopK — Unified Multimodal Image Discovery & Video Scene Retrieval System

<div align="center">
  <img src="public/branding/topk-logo.png" alt="TopK Logo" width="104" height="104" style="margin-bottom: 14px;" />
  <h1>TopK Visual & Temporal Asset Search</h1>
  <p><strong>Enterprise unified multimodal visual discovery and temporal video scene retrieval platform powered natively by TopK Cloud Vector Engine (topk.io), official topk-js SDK, and seamless single-page routing.</strong></p>

  <p>
    <a href="https://topk.io"><img src="https://img.shields.io/badge/TopK_Cloud-aws--us--east--1-FF5500?logo=databricks&logoColor=white" alt="TopK Cloud" /></a>
    <a href="https://www.npmjs.com/package/topk-js"><img src="https://img.shields.io/badge/topk--js-v0.16.1-FF5500?logo=npm&logoColor=white" alt="topk-js" /></a>
    <img src="https://img.shields.io/badge/Express-5.0-000000?logo=express&logoColor=white" alt="Express 5" />
    <img src="https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white" alt="TypeScript 5" />
    <img src="https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite&logoColor=white" alt="Vite 6" />
    <img src="https://img.shields.io/badge/TailwindCSS-v4.0-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
    <img src="https://img.shields.io/badge/License-MIT-green.svg" alt="License: MIT" />
  </p>
</div>

---

## 1. Executive Summary

**TopK Search** is an enterprise-grade AI multimodal retrieval platform built from the ground up on the **TopK Cloud Vector Engine** ([topk.io](https://topk.io)). It unifies high-resolution commercial photography discovery and sub-shot temporal video scene retrieval into a single, cohesive application.

Unlike fragmented pipelines requiring separate databases, vector indices, and keyword search layers, TopK provides **true native hybrid retrieval**—combining 512-dimensional multimodal latent embeddings, BM25 keyword matching, metadata attribute filtering, and custom score boosts inside a unified query pass.

The system unifies both **Image Discovery** (`/library`) and **Video Scene Retrieval** (`/video-library`) with **client-side React Router navigation**, running on **one unified Express backend** and **one Vite frontend** with zero port jumping or external redirects.

---

## 2. Key Capabilities & Highlights

```
┌───────────────────────────────────────────────────────────────────────────────────┐
│                                 CORE HIGHLIGHTS                                   │
├───────────────────────────────────┬───────────────────────────────────────────────┤
│ ⚡ TopK Cloud Hybrid Retrieval     │ Sub-25ms semantic vector + BM25 search via    │
│                                   │ official topk-js SDK (aws-us-east-1-elastica) │
├───────────────────────────────────┼───────────────────────────────────────────────┤
│ 🎬 Temporal Video Scene Search    │ Sub-shot segmentation (10-25s intervals) with │
│                                   │ interactive timeline dots in TopK orange      │
├───────────────────────────────────┼───────────────────────────────────────────────┤
│ 📦 Selective Scene Clip Export    │ Download individual scene clips (.mp4) or ZIP │
│                                   │ bundles with automated scenes-manifest.json   │
├───────────────────────────────────┼───────────────────────────────────────────────┤
│ 🔄 Unified Top Switcher           │ Instant toggle ([ 🖼️ Images ▾ ] / [ 🎬 Videos])│
│                                   │ with smooth client-side React Router state    │
├───────────────────────────────────┼───────────────────────────────────────────────┤
│ 📱 YouTube-Style Mobile UX        │ Responsive cards, zero text collision, player │
│                                   │ speed settings (0.75x-2x), and Ask AI drawer  │
├───────────────────────────────────┼───────────────────────────────────────────────┤
│ 🛠️ Built-in Diagnostics Tool      │ One-command cloud health & collection verify  │
│                                   │ via npm run topk:inspect                      │
└───────────────────────────────────┴───────────────────────────────────────────────┘
```

---

## 3. System Architecture

TopK serves as the cloud retrieval backbone, managing dedicated collections for both photographic archives and temporal video scene segments:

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
│  • Action: "Driving" / "Cruising"      • Location: "Coastal highway"   │
│  • Attributes: category, color, background, shot type, has_people      │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                  ┌─────────────────┴─────────────────┐
                  ▼                                   ▼
┌───────────────────────────────────┐ ┌───────────────────────────────────┐
│     512-Dim Vector Projection     │ │     Structured Schema Filters     │
│  • Latent semantic embedding      │ │  • category = 'Footwear'          │
│  • Unit-sphere L2 normalization   │ │  • dominant_color = 'red'         │
│  • Multimodal cluster alignment   │ │  • duration / resolution / style  │
└─────────────────┬─────────────────┘ └─────────────────┬─────────────────┘
                  │                                     │
                  └─────────────────┬───────────────────┘
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                 TopK Cloud Retrieval Engine (topk.io)                  │
│  Region: aws-us-east-1-elastica | SDK: topk-js v0.16.1                 │
│                                                                        │
│  Collection: topk_image_assets                                         │
│  • 512-dim cosine distance vector index                                │
│  • Keyword-indexed attributes: category, title, tags_text, color       │
│                                                                        │
│  Collection: topk_video_scenes                                         │
│  • 512-dim cosine distance vector index                                │
│  • Temporal metadata: start_seconds, end_seconds, scene_number         │
│  • Dialogue transcript & shot descriptions with BM25 ranking           │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                   Unified Client Viewport (/library)                   │
│  • Top Dropdown Switcher: [ 🖼️ Images ▾ ] ⇄ [ 🎬 Videos ▾ ]            │
│  • Permanent Sticky Header: TopK Logo + Switcher + Upload Button       │
│  • Sticky Search Bar: Real-time query input + Active TopK Cloud badge  │
│  • Visual Discovery Grid: Best-match badges & interactive asset modal  │
│  • Video Scene Browser: Timeline markers, continuous scrub, clip export│
│  • Interactive Ask AI Copilot: Desktop side-by-side & mobile drawer    │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Feature Deep Dive

### 🖼️ 1. Multimodal Image Discovery (`/library`)
- **Sub-25ms TopK Cloud Vector Search**: Queries the `topk_image_assets` collection with cosine distance metric, returning ranked matches with confidence percentages (e.g., `98.4% Best Match`).
- **Hybrid Faceted Filtering**: Seamlessly filter by Category (*Footwear, Apparel, Accessories, Lifestyle, Portraits, Architecture*), Dominant Color palette (*Red, Orange, Yellow, Green, Blue, Neutral*), Background style (*White, Studio, Outdoor*), and Orientation (*Landscape, Portrait, Square*).
- **Interactive Ask AI Copilot**: Side-by-side conversational search powered by TopK with prompt suggestions (`"Red sneakers on white background"`, `"Editorial portraits with natural light"`).
- **Batch Asset Management**: Checkbox multi-selection, bulk ZIP archive download, CSV metadata export, and custom collection assignment.

### 🎬 2. Temporal Video Scene Retrieval (`/video-library`)
- **Sub-Shot Temporal Segmentation**: Decomposes long video assets into discrete semantic scenes (10–25s intervals) indexed into `topk_video_scenes` with visual embeddings, dialogue transcripts, and subject tags.
- **Dual-Mode Timeline Navigation**:
  - **Continuous Scrub**: Drag or click anywhere across the timeline track for smooth, continuous playhead positioning.
  - **Discrete Scene Jumps**: Click directly on glowing orange scene markers on the timeline to seek immediately to that scene's exact start time.
- **Selective Scene Clip & Bundle Export**:
  - **Single Scene Clip**: Download only the active scene as an optimized standalone `.mp4` clip (e.g., `VID-0342-Scene-2-ocean-view-driving.mp4`).
  - **Multi-Scene ZIP Bundle**: Multi-select scenes across video timelines and export an automated ZIP archive (`VID-0342-selected-scenes-bundle.zip`) containing individual MP4 scene clips and an automated `scenes-manifest.json` descriptor.
  - **Full Video Download**: One-click download of the complete source video asset.

### 🔄 3. Unified Cross-Platform User Experience
- **Single-App Client Routing**: Switch between Images (`/library`) and Videos (`/video-library`) via React Router without page reloads or external port redirects.
- **Permanent Sticky Pinned Controls**: Top header bar (with the `Upload` button) and the full search bar remain sticky at `top-0` upon scroll across both desktop and mobile viewports.
- **Mobile-Optimized Experience (< 768px)**:
  - Clean card rows with ellipsis truncation (`...`) to prevent text collisions.
  - Generous bottom clearance (`mb-24`) ensuring the floating orange **Ask AI** action button never covers list items.
  - YouTube-style video player controls without focus rings, clean timecode display, and settings gear popover for playback speed (`0.75x`–`2x`) and mute toggle.

---

## 5. Repository Structure

```
topk-image-video-search/
├── .agents/skills/topk/            # Official TopK Agent Skill (patterns & SDK guides)
├── public/                         # Public branding, SVG icons, and static assets
├── scripts/
│   ├── topk-inspect.mjs            # CLI diagnostic tool to verify TopK collections & counts
│   └── download-assets.js          # High-resolution asset fetching utility
├── server/
│   ├── embeddings.ts               # 512-dimensional semantic embedding generator
│   ├── topk.ts                     # TopK Cloud SDK client, schemas & vector search queries
│   ├── index.ts                    # Express REST API endpoints (/api/search, /api/video-search)
│   └── server.mjs                  # Bundled production server
├── src/
│   ├── app/
│   │   ├── App.tsx                 # Root application wrapper with Navigation
│   │   └── router.tsx              # React Router: /library, /video-library, /favorites...
│   ├── components/
│   │   ├── layout/                 # Header with Switcher, MobileHeader, Sidebar, Nav
│   │   ├── gallery/                # ImageGrid, AssetCard, AssetDetailModal
│   │   ├── video/                  # VideoGrid, VideoCard, VideoTimeline, SceneBrowser
│   │   ├── player/                 # CustomVideoPlayer, VideoSettingsPopover
│   │   ├── search/                 # SearchBar with Active TopK Cloud status badge
│   │   ├── ai-assistant/           # AskAIPanel & MobileVideoAskAISheet
│   │   └── upload/                 # Drag-and-drop file upload modal
│   ├── context/                    # LibraryContext & VideoLibraryContext
│   ├── data/                       # Seed assets, seed videos, and scene metadata
│   ├── features/                   # Multimodal intent parsers & TopK query builders
│   ├── services/                   # Database client & IndexedDB caching
│   └── types/                      # TypeScript definitions (Asset, Video, Scene)
├── .env                            # TopK API key & cloud region configuration
├── package.json                    # Project dependencies & build scripts
├── tsconfig.json                   # TypeScript strict compiler options
└── vite.config.ts                  # Vite config with path aliases & API proxy
```

---

## 6. Quick Start Guide

### Prerequisites
- **Node.js**: `v20.x` or later
- **npm**: `v10.x` or later
- **TopK API Key**: From [console.topk.io](https://console.topk.io)

### 1. Installation
Clone the repository and install all dependencies:

```bash
git clone https://github.com/harshaarmin/topk-image-video-search.git
cd topk-image-video-search
npm install
```

### 2. Configure Environment
Create a `.env` file in the root directory:

```bash
TOPK_API_KEY=your_topk_api_key_here
TOPK_REGION=aws-us-east-1-elastica
PORT=3001
```

### 3. Verify TopK Cloud Diagnostics
Run the built-in diagnostic tool to test cloud connectivity and inspect collection indices:

```bash
npm run topk:inspect
```

*Expected Output:*
```text
🔍 TopK Cloud Diagnostics [Region: aws-us-east-1-elastica]
🔑 API Key: JiwWM692...TtvD

✅ Connection successful! Found 2 collection(s):

📦 Collection: "topk_image_assets"
   └─ Documents: 50
   └─ Sample IDs: APP-0101, APP-0102

📦 Collection: "topk_video_scenes"
   └─ Documents: 64
   └─ Sample IDs: SCN-0087-01, SCN-0087-02
```

### 4. Launch the TopK API Backend
Start the unified Express server on port `3001`:

```bash
npm run server
```

*Output:*
```text
[TopK Cloud] Connecting to TopK engine (aws-us-east-1-elastica)...
[TopK Cloud] Successfully indexed 50 images into topk_image_assets!
[TopK Cloud] Successfully indexed 64 video scenes into topk_video_scenes!
🚀 TopK Cloud API server running exclusively on http://localhost:3001
```

### 5. Launch the Frontend Development Server
In another terminal, launch the Vite development server:

```bash
npm run dev
```

*Output:*
```text
  VITE v6.0.0  ready in 280 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: http://192.168.0.5:3000/
```

Open your browser to:
- **Image Discovery**: [http://localhost:3000/library](http://localhost:3000/library)
- **Video Scene Retrieval**: [http://localhost:3000/video-library](http://localhost:3000/video-library)

Click the **`[ 🖼️ Images ▾ ]`** or **`[ 🎬 Videos ▾ ]`** top dropdown switcher to navigate instantly between libraries.

---

## 7. Unified REST API Reference

The backend runs on port `3001` and handles both media modalities:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | TopK Cloud connection status, region, collections, and document counts |
| `POST` | `/api/search` | Multimodal visual discovery query against `topk_image_assets` |
| `GET` | `/api/videos` | List all cataloged video assets with durations and scene totals |
| `GET` | `/api/videos/:id` | Full video metadata with detailed temporal scenes |
| `GET` | `/api/videos/:id/scenes`| Temporal scene segments for an individual video asset |
| `POST` | `/api/videos/:id/favorite`| Toggle favorite status for a video |
| `POST` | `/api/video-search` | Scene-level vector retrieval against `topk_video_scenes` |

### Sample Search Payload (`POST /api/search`):
```json
{
  "rawText": "red sneakers on a white background, studio shots only",
  "isAI": true,
  "filters": {
    "category": "Footwear",
    "dominantColor": "red",
    "background": "white",
    "orientation": "landscape"
  },
  "sortBy": "relevance"
}
```

### Sample Search Response:
```json
{
  "assets": [...],
  "totalMatches": 21,
  "totalIndexed": 50,
  "searchTimeMs": 24,
  "engine": "TopK Cloud Vector Engine (topk.io)",
  "queryExplanation": "I found 21 images out of 50 using TopK Cloud vector similarity. The best match is highlighted, and the top 21 are loaded."
}
```

---

## 8. Demo Scenarios & Test Queries

Try entering any of the following natural language queries into the TopK search bar:

### 🖼️ Image Discovery Queries:
1. `"red sneakers on a white background, studio shots only"` → Ranks `SNK-0412.jpg` (Nike Dunk Low Retro University Red) as 98.4% Best Match.
2. `"black leather jackets photographed outdoors"` → Surfaces urban outerwear photography with natural lighting.
3. `"brown leather handbags with neutral backdrop"` → Surfaces artisan luxury leather accessories on studio backdrops.
4. `"aerial modern coastal architecture"` → Retrieves drone perspectives of contemporary waterfront villas.

### 🎬 Video Scene Retrieval Queries:
1. `"red sports car driving along coastal highway"` → Retrieves `VID-0342.mp4` with discrete scene jumps at `00:15`, `00:45`, and `01:10`.
2. `"modern skyscrapers and urban city transit"` → Surfaces metropolitan transit and architectural drone footage in `VID-0360.mp4`.
3. `"studio product showcase of athletic shoes"` → Highlights footwear showcase clips with 360-degree turntable shots in `VID-0087.mp4`.
4. `"ocean waves crashing against rocky shoreline"` → Jumps directly to coastal nature scenes in `VID-0215.mp4`.

---

## 9. Technology Stack

- **Cloud Vector Engine**: [TopK Cloud](https://topk.io) (`topk-js` SDK)
- **Frontend Framework**: [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- **Build Tooling**: [Vite 6](https://vitejs.dev)
- **Styling & Design System**: [Tailwind CSS v4](https://tailwindcss.com)
- **Iconography**: [Lucide React](https://lucide.dev)
- **Backend Runtime**: [Node.js](https://nodejs.org) + [Express 5](https://expressjs.com)
- **Client Storage**: [Dexie.js (IndexedDB)](https://dexie.org)
- **Archive Generation**: [JSZip](https://stuk.github.io/jszip/)

---

## 10. License

This project is licensed under the **MIT License** — feel free to use, modify, and distribute for commercial and personal projects.
