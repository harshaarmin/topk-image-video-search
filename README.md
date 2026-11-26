# TopK — Unified Multimodal Image Discovery & Video Scene Retrieval System

<div align="center">
  <img src="public/branding/topk-logo.png" alt="TopK Logo" width="104" height="104" style="margin-bottom: 14px;" />
  <h1>TopK Visual & Temporal Asset Search</h1>
  <p><strong>Enterprise unified multimodal visual discovery and temporal video scene retrieval platform powered natively by TopK Cloud Vector Engine (topk.io), official TopK Python SDK (topk-sdk), FastAPI, and React 19.</strong></p>

  <p>
    <a href="https://topk.io"><img src="https://img.shields.io/badge/TopK_Cloud-aws--us--east--1-FF5500?logo=databricks&logoColor=white" alt="TopK Cloud" /></a>
    <a href="https://pypi.org/project/topk-sdk/"><img src="https://img.shields.io/badge/topk--sdk-Python_v0.16.1-3776AB?logo=python&logoColor=white" alt="topk-sdk Python" /></a>
    <img src="https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi&logoColor=white" alt="FastAPI" />
    <img src="https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white" alt="TypeScript 5" />
    <img src="https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite&logoColor=white" alt="Vite 6" />
    <img src="https://img.shields.io/badge/TailwindCSS-v4.0-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
    <img src="https://img.shields.io/badge/License-MIT-green.svg" alt="License: MIT" />
  </p>
</div>

---

## 1. Executive Summary

**TopK Search** is an enterprise-grade AI multimodal retrieval platform built from the ground up on the **TopK Cloud Vector Engine** ([topk.io](https://topk.io)) and the official **TopK Python SDK** (`topk-sdk`). It unifies high-resolution commercial photography discovery and sub-shot temporal video scene retrieval into a single, cohesive architecture.

Unlike fragmented architectures requiring separate databases, vector indices, and keyword search layers, TopK provides **true native hybrid retrieval**—combining 512-dimensional multimodal latent embeddings, keyword matching, metadata attribute filtering, and custom score boosts inside a unified query pass.

The system unifies both **Image Discovery** (`/library`) and **Video Scene Retrieval** (`/video-library`) with **client-side React Router navigation**, running on a high-performance **FastAPI backend (port 3001)** and a **React 19 Vite frontend (port 3000)**.

---

## 2. Key Capabilities & Highlights

```
┌───────────────────────────────────────────────────────────────────────────────────┐
│                                 CORE HIGHLIGHTS                                   │
├───────────────────────────────────┬───────────────────────────────────────────────┤
│ ⚡ TopK Cloud Hybrid Retrieval     │ Sub-25ms semantic vector retrieval via        │
│                                   │ official topk-sdk Python (aws-us-east-1)      │
├───────────────────────────────────┼───────────────────────────────────────────────┤
│ 🐍 Pure Python SDK Backend        │ Clean FastAPI service utilizing official      │
│                                   │ TopK Python SDK (topk_sdk.Client & query)     │
├───────────────────────────────────┼───────────────────────────────────────────────┤
│ 🎬 Temporal Video Scene Search    │ Sub-shot segmentation (10-25s intervals) with │
│                                   │ interactive timeline dots in TopK orange      │
├───────────────────────────────────┼───────────────────────────────────────────────┤
│ 📦 Selective Scene Clip Export    │ Download individual scene clips (.mp4) or ZIP │
│                                   │ bundles with automated scenes-manifest.json   │
├───────────────────────────────────┼───────────────────────────────────────────────┤
│ 🔄 Unified Navigation Switcher    │ Instant toggle ([ 🖼️ Images ▾ ] / [ 🎬 Videos])│
│                                   │ with smooth client-side React Router state    │
├───────────────────────────────────┼───────────────────────────────────────────────┤
│ 📱 YouTube-Style Mobile UX        │ Responsive cards, zero text collision, player │
│                                   │ speed settings (0.75x-2x), and Ask AI drawer  │
├───────────────────────────────────┼───────────────────────────────────────────────┤
│ 🛠️ Built-in Diagnostics Tool      │ One-command cloud health & collection verify  │
│                                   │ via python3 scripts/topk-inspect.py           │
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
│  Region: aws-us-east-1-elastica | SDK: topk-sdk (Python)               │
│                                                                        │
│  Collection: topk_image_assets (402 Curated Visual Assets)             │
│  • 512-dim cosine distance vector index                                │
│  • Keyword-indexed attributes: category, title, color, background      │
│                                                                        │
│  Collection: topk_video_scenes (64 Indexed Video Scenes)               │
│  • 512-dim cosine distance vector index                                │
│  • Temporal metadata: start_seconds, end_seconds, shot_type            │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│         FastAPI Backend (/api/search & /api/video-search)              │
│  • Sub-25ms vector distance query execution                            │
│  • Real-time score normalization & scene-level match alignment         │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│             React 19 Frontend UI (Port 3000, Vite Proxy)               │
│  • Instant Hero Best Match cards with TopK badges                      │
│  • Video player with timeline markers, instant scene jump & download   │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 4. TopK Python SDK Implementation Details

The backend communicates with TopK Cloud via the official `topk-sdk` package:

### Client Initialization
```python
import os
from topk_sdk import Client

client = Client(
    api_key=os.environ["TOPK_API_KEY"],
    region=os.environ.get("TOPK_REGION", "aws-us-east-1-elastica")
)
```

### Schema Definition & Collection Creation
```python
from topk_sdk.schema import text, int as schema_int, f32_vector, vector_index, keyword_index, bool as schema_bool

# Video scenes schema with 512-dimensional vector index
client.collections().create(
    name="topk_video_scenes",
    schema=[
        text("title", index=keyword_index()),
        text("video_id", index=keyword_index()),
        schema_int("start_seconds"),
        schema_int("end_seconds"),
        text("shot_type", index=keyword_index()),
        f32_vector("embedding", dimension=512, index=vector_index(metric="cosine"))
    ]
)
```

### Vector Similarity Querying
```python
from topk_sdk.query import select, field, fn

# Retrieve nearest scenes by cosine distance
results = client.collection("topk_video_scenes").query(
    select("title", "video_id", dist=fn.vector_distance("embedding", query_vector))
    .sort(field("dist"), asc=True)
    .limit(30)
)

for row in results:
    scene_id = row["_id"]
    distance = row["dist"]
    similarity = max(0.0, min(1.0, 1.0 - distance))
    print(f"Scene {scene_id} -> Similarity: {similarity:.4f}")
```

---

## 5. Quick Start Guide

### Prerequisites
- **Python**: `3.10` or later
- **Node.js**: `v20.x` or later (for React frontend)
- **TopK Cloud API Key**: Registered from [topk.io](https://topk.io)

---

### Step 1: Clone and Configure Environment

```bash
git clone https://github.com/harshaarmin/topk-image-video-search.git
cd topk-image-video-search

# Configure TopK credentials
cp .env.example .env
```

Edit `.env` with your TopK credentials:
```env
TOPK_API_KEY=your_topk_api_key_here
TOPK_REGION=aws-us-east-1-elastica
PORT=3001
```

---

### Step 2: Install Dependencies

#### Python Backend
```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

#### Frontend
```bash
npm install
```

---

### Step 3: Verify TopK Cloud Collections

Run the diagnostics script to verify connection to TopK Cloud and inspect index state:

```bash
python3 scripts/topk-inspect.py
# or
npm run topk:inspect
```

Expected output:
```text
🔍 [TopK Cloud] Inspecting collections in region: aws-us-east-1-elastica...
✅ Found 2 collections:
  • topk_assets_v9_photographic (Schema fields: 7, 513 indexed assets)
    Sample queries working (5 sample records returned)
  • topk_scenes_v9_videos (Schema fields: 5, 264 indexed scenes)
    Sample queries working (5 sample records returned)
```

---

### Step 4: Run the Application

Start the backend and frontend in separate terminals:

#### Terminal 1 — Python FastAPI Backend
```bash
source venv/bin/activate
uvicorn server.main:app --host 0.0.0.0 --port 3001 --reload
```

#### Terminal 2 — React 19 Frontend
```bash
npm run dev
```

Open your browser at **`http://localhost:3000`** to start discovering assets!

---

## 6. Endpoints Reference

The FastAPI backend exposes the following REST endpoints on port `3001`:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | TopK Cloud status, region, collection metadata, and asset counts |
| `POST` | `/api/search` | Multimodal semantic search across 513 genuine photographic assets in TopK |
| `GET` | `/api/videos` | List all 69 distinct video titles with duration and scene metadata |
| `GET` | `/api/videos/{id}` | Detailed metadata for a single video including all temporal scenes |
| `GET` | `/api/videos/{id}/scenes` | List temporal scenes partitioned for an individual video |
| `POST` | `/api/videos/{id}/favorite` | Toggle favorite state for a video asset |
| `POST` | `/api/video-search` | Scene-level vector similarity search powered by `topk-sdk` |

---

## 7. Project Structure

```text
topk-image-video-search/
├── server/                      # Python FastAPI Backend
│   ├── __init__.py
│   ├── main.py                  # FastAPI application & API endpoints
│   ├── topk_service.py          # TopK Cloud client using topk-sdk
│   ├── embeddings.py            # 512-dim multimodal semantic vector generator
│   ├── query_parser.py          # Natural language intent & attribute extractor
│   └── seed_data.json           # 513 photographic assets & 264 video scenes
├── scripts/
│   ├── topk-inspect.py          # TopK Cloud diagnostic & verification script
│   ├── download-videos.mjs      # Video asset asset downloader
│   └── setup-video-thumbnails.mjs # Scene poster extraction helper
├── src/                         # React 19 Frontend
│   ├── components/              # Shared UI (Navigation, Top Switcher, SearchBar)
│   ├── features/
│   │   ├── search/              # Image visual discovery view (/library)
│   │   └── video-search/        # Video scene retrieval view (/video-library)
│   └── types/                   # TypeScript interfaces
├── public/                      # Static assets, local videos & thumbnails
├── requirements.txt             # Python dependencies (topk-sdk, fastapi, uvicorn)
├── package.json                 # Frontend scripts & dependencies
├── vite.config.ts               # Vite dev server configuration & API proxy
└── README.md                    # Comprehensive documentation
```

---

## 8. License

This project is licensed under the [MIT License](LICENSE).
TopK is a trademark of [TopK Technologies, Inc.](https://topk.io)
