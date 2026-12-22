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

```text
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

```text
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
├── server/                         # Python FastAPI backend
│   ├── main.py                     # API endpoints and application
│   ├── topk_service.py             # TopK Cloud integration
│   ├── embeddings.py               # Multimodal embedding generation
│   ├── query_parser.py             # Natural language query processing
│   └── seed_data.json              # Asset and video scene metadata
│
├── src/                            # React 19 frontend
│   ├── components/                 # Shared UI components
│   ├── features/
│   │   ├── search/                 # Image discovery
│   │   └── video-search/           # Video scene retrieval
│   └── types/                      # TypeScript interfaces
│
├── public/                         # Images, videos and thumbnails
│
├── scripts/                        # Asset processing, utilities and DR automation
│   ├── topk-inspect.py             # TopK Cloud diagnostics
│   ├── backup-media.sh             # Upload media to RustFS
│   ├── restore-media.sh            # Restore media to a PVC
│   ├── verify-backup.sh            # Verify media backups
│   ├── build_400_catalog.py
│   ├── build_diverse_interleaved_catalog.py
│   ├── build_full_diverse_library.py
│   ├── download_all_real_photos.py
│   ├── download-videos.mjs
│   ├── extract_all_frames.swift
│   ├── generate_all_seed_data.py
│   ├── pexels_catalog_blueprint.json
│   ├── process_all_videos.swift
│   ├── replace_with_pexels_videos.py
│   ├── retry_and_finalize.py
│   ├── setup-video-thumbnails.mjs
│   └── video_specs_real.json
│
├── k8s/                            # Kubernetes deployment manifests
│   ├── storage.yaml                # Media PersistentVolumeClaim
│   ├── media-transfer.yaml         # Initial media transfer Pod
│   ├── backend.yaml                # Backend Deployment and Service
│   ├── frontend.yaml               # Frontend Deployment and Service
│   └── recovery/
│       ├── storage.yaml            # Recovery PVC
│       ├── backend.yaml            # Recovery backend resources
│       ├── frontend.yaml           # Recovery frontend resources
│       └── nginx-config.yaml       # Recovery Nginx configuration
│
├── Dockerfile.backend              # FastAPI Docker image
├── Dockerfile.frontend             # React/Nginx Docker image
├── docker-compose.yml              # Local container orchestration
├── nginx.conf                      # Frontend API reverse proxy
├── .dockerignore                   # Docker build exclusions
│
├── requirements.txt                # Python dependencies
├── package.json                    # Frontend dependencies and scripts
├── vite.config.ts                  # Vite configuration
├── .env.example                    # Environment configuration template
└── README.md                       # Project documentation
```

---

## 8. DevOps & Containerization

The application is containerized using separate Docker images for the React frontend and FastAPI backend.

### Docker Components

| Component | Technology | Purpose |
|---|---|---|
| Frontend | Docker, Nginx | Builds and serves the React application |
| Backend | Docker, Python 3.12 | Runs the FastAPI application |
| Orchestration | Docker Compose | Runs frontend and backend together |
| Reverse Proxy | Nginx | Routes API requests to the backend |

Build and start the application locally:

```bash
docker compose up --build -d
```

Access the application:

- Frontend: `http://localhost:3000`
- API health: `http://localhost:3000/api/health`

Check container status:

```bash
docker compose ps
```

Stop the Compose application:

```bash
docker compose down
```

---

## 9. Kubernetes Deployment

The application is deployed to a local Kubernetes cluster using Docker Desktop Kubernetes.

### Kubernetes Resources

| Resource | Name | Purpose |
|---|---|---|
| Namespace | `topk` | Isolates application resources |
| Deployment | `topk-backend` | Runs the FastAPI backend |
| Deployment | `topk-frontend` | Runs the React frontend |
| Service | `backend` | Internal backend access |
| Service | `frontend` | Internal frontend access |
| PVC | `topk-media-pvc` | Stores application media |

### Deployment Manifests

Kubernetes manifests are maintained under `k8s/`.

```text
k8s/
├── storage.yaml
├── media-transfer.yaml
├── backend.yaml
├── frontend.yaml
└── recovery/
    ├── storage.yaml
    ├── backend.yaml
    ├── frontend.yaml
    └── nginx-config.yaml
```

### Initial Media Import

The media-transfer Pod is used to copy the local media assets into the Kubernetes PersistentVolumeClaim during initial setup.

Create the PVC and transfer Pod:

```bash
kubectl apply -f k8s/storage.yaml
kubectl apply -f k8s/media-transfer.yaml
```

Wait for the transfer Pod to become ready:

```bash
kubectl wait --for=condition=Ready \
  pod/topk-media-transfer \
  -n topk \
  --timeout=120s
```

Copy the local media assets into the PVC:

```bash
kubectl cp public/assets \
  topk/topk-media-transfer:/data/ \
  -n topk
```

**Note:** Applying `media-transfer.yaml` only creates the transfer Pod. The `kubectl cp` command performs the actual file transfer. This is an initial import step, not something required for routine application deployments.

### Deploy Application Resources

After the initial media import, deploy the application:

```bash
kubectl apply -f k8s/backend.yaml
kubectl apply -f k8s/frontend.yaml
```

Inspect the deployment:

```bash
kubectl get pods -n topk
kubectl get services -n topk
kubectl get pvc -n topk
```

---

## 10. Persistent Storage & Backup Architecture

TopK contains approximately 1.9 GB of local media, including images, video files and thumbnails.

A Kubernetes PersistentVolumeClaim named `topk-media-pvc` provides persistent storage for these assets.

The backup architecture uses two complementary mechanisms:

1. **Velero:** Backs up Kubernetes resource definitions and cluster configuration.
2. **RustFS + AWS CLI:** Stores the actual media files in an S3-compatible object-storage bucket.

### Backup Architecture

```text
                 TOPK APPLICATION
                        |
              Kubernetes Namespace
                     topk
                        |
              topk-media-pvc (PVC)
                        |
              Media Backup Kubernetes Job
                        |
                   AWS CLI
                        |
                  RustFS S3 API
                        |
               velero-backups bucket
                        |
                 topk-media/
```

### Backup Infrastructure

| Component | Purpose |
|---|---|
| Velero | Kubernetes resource backup and restoration |
| RustFS | Local S3-compatible object storage |
| AWS CLI | Media upload, listing and restoration |
| Kopia | Velero data-movement repository mechanism |
| Kubernetes Jobs | Execute backup, restore and verification tasks |

### Velero Resource Backup

Create a backup of the TopK namespace:

```bash
velero backup create topk-resource-backup \
  --include-namespaces topk \
  --wait
```

Inspect the backup:

```bash
velero backup get
velero backup describe topk-resource-backup --details
```

**Storage limitation:** Docker Desktop's local-path storage uses `hostPath` volumes. Velero's file-system backup does not support this volume type in the current setup, so the media volume is skipped. The media is therefore backed up separately to RustFS.

### Media Backup

The automated backup script creates a Kubernetes Job that mounts the media PVC read-only and synchronizes the files to RustFS.

Run:

```bash
./scripts/backup-media.sh
```

The script generates a unique backup ID and stores files under:

```text
s3://velero-backups/topk-media/<backup-id>/assets/
```

### Verify a Media Backup

Use the backup ID printed by the backup script:

```bash
./scripts/verify-backup.sh <backup-id>
```

The verification Job checks the RustFS backup and reports the total object count and storage size.

### Media Restoration

Create a fresh, unused PVC in the `topk` namespace before running the restore script.

Then run:

```bash
./scripts/restore-media.sh <backup-id> <destination-pvc>
```

The restore script:

- Checks the backup ID and destination PVC.
- Checks that the PVC is not mounted by an active Pod.
- Creates a Kubernetes restore Job.
- Downloads media from RustFS into the destination PVC.
- Reports the restored file count and storage usage.

Do not restore into a PVC currently used by the application. Use a fresh, unused destination PVC for recovery testing.

---

## 11. Disaster Recovery Validation

The recovery workflow was tested using separate recovery PVCs and isolated recovery resources.

### Recovery Process

1. Back up the original TopK media PVC to RustFS.
2. Create a separate recovery PVC.
3. Restore the media from the RustFS backup.
4. Deploy an isolated recovery backend using a restored PVC.
5. Deploy an isolated recovery frontend using restored media.
6. Expose the recovery frontend using Kubernetes port-forwarding.
7. Verify application accessibility and restored media.
8. Run an independent integrity comparison between the original and restored media.
9. Mount the automated restore PVC into an isolated Nginx Pod and verify that a restored video can be served over HTTP.

### Recovery Test Results

| Validation | Result |
|---|---|
| Original media files | 915 |
| Objects uploaded to RustFS | 915 |
| Backup size | 1,972,102,866 bytes |
| Restored media files | 915 |
| Video files restored | 69 |
| Aggregate SHA-256 manifest comparison | Matched |
| Recovery backend | Running |
| Recovery frontend | Running |
| Recovery website | Accessible |
| Restored MP4 served through Nginx | HTTP 200 OK |

The original and restored media produced matching aggregate SHA-256 manifest hashes:

```text
56ae5b0a9884fb9725fa0dc47c4e0425471c6e3da17739cc7b674ddd8c4d87fc
```

This confirms that the restored file contents and paths matched the source.

The recovery frontend was tested through:

```bash
kubectl port-forward -n topk service/frontend-recovery 8081:80
```

Open:

```text
http://localhost:8081
```

Additionally, the automated restore was tested independently by mounting its newly restored PVC into an isolated Nginx Pod. A sample MP4 file was requested over HTTP and returned:

```text
HTTP/1.1 200 OK
Content-Type: video/mp4
```

This verified that the restored video was accessible and could be served by a web server.

### Recovery Limitations

- The Kubernetes cluster, persistent storage and RustFS instance are all hosted on the same Mac.
- This demonstrates application and media recovery, but does not protect against complete host-machine or local storage loss.
- The TopK Cloud API key was not configured during the recovery test. The backend health endpoint responded, but reported a degraded status. Live semantic vector search was therefore not verified.
- TopK Cloud collections are external services and are not included in the RustFS media backup.

---

## 12. Backup & Recovery Scripts

```text
scripts/
├── backup-media.sh
├── restore-media.sh
└── verify-backup.sh
```

| Script | Responsibility |
|---|---|
| `backup-media.sh` | Uploads persistent media to RustFS |
| `restore-media.sh` | Restores media to a destination PVC |
| `verify-backup.sh` | Checks backup availability and object count |

All scripts use Kubernetes Jobs and the existing `cloud-credentials` Secret. Credentials are not stored in the repository.

---

## 13. License

This project is licensed under the [MIT License](LICENSE).

TopK is a trademark of [TopK Technologies, Inc.](https://topk.io).
