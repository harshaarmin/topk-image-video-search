# TopK Video Library & AI Scene Retrieval — Demo Scenarios

This document outlines the demonstration scenarios available in the TopK AI Video Library and Scene Retrieval module. Each scenario showcases semantic retrieval across 512-dimensional vector embeddings stored in PostgreSQL with pgvector and indexed via HNSW cosine similarity.

---

## Architecture Overview

- **Storage**: Real local stock MP4 video files stored in `public/assets/videos/`.
- **Database**: PostgreSQL 16 with the `pgvector` extension running in the Docker container `topk-postgres-vector`.
- **Vector Indexing**: HNSW index (`vector_cosine_ops`) over 512-dimensional normalized unit vector embeddings.
- **Scene-Level Precision**: Every video is partitioned into temporal scenes with start/end timestamps, descriptions, shot types, subject tags, and speech/visual transcripts.
- **Dual-Engine Search**: Production pgvector backend at `/api/video-search` with client-side fallback provider in `src/features/video-search/videoSearchEngine.ts`.

---

## Predefined Search Scenarios

### Scenario 1: Coastal Car Driving (Reference Benchmark)
- **Natural Language Query**:
  > `"Find the car driving scene from the coastal shoot, preferably the wide scenic shots."`
- **Top Match**: `VID-0342.mp4` (Coastal Highway — Car Driving Along Scenic Route)
- **Overall Match**: `98.4%` (Highlighted as Hero Best Match)
- **Timeline Markers**:
  - `00:12 – 00:28` (Scene 1: Coastal road — wide shot, 98.7% match)
  - `00:56 – 01:18` (Scene 2: Ocean view — driving, 97.9% match)
  - `01:42 – 02:04` (Scene 3: Car close-up tracking, 96.1% match)
- **Scene Refinement Chips**:
  - *"Only wide shots"*
  - *"Show scenes with the car exterior"*
  - *"Shorter clips (< 1 min)"*
  - *"Show aerial or drone views"*

---

### Scenario 2: Footwear & Urban Stride
- **Natural Language Query**:
  > `"Footwear walking on concrete, close-up or low angle."`
- **Top Match**: `VID-0087.mp4` (Footwear Street Walk & Urban Motion)
- **Overall Match**: `95.8%`
- **Key Scenes**:
  - `00:08 – 00:22`: Low-angle street stride on concrete pavement
  - `00:44 – 01:02`: Macro detail of sneaker sole contact

---

### Scenario 3: Outdoor Fashion & Streetwear
- **Natural Language Query**:
  > `"Fashion model walking outdoors, daylight."`
- **Top Match**: `VID-0733.mp4` (Contemporary Fashion Lifestyle)
- **Overall Match**: `94.6%`
- **Key Scenes**:
  - `00:14 – 00:32`: Daylight sidewalk walk with soft natural illumination
  - `00:45 – 01:05`: Medium turnaround tracking shot

---

### Scenario 4: Coastal Waves & Nature
- **Natural Language Query**:
  > `"Ocean waves crashing against rocks, dramatic sunset."`
- **Top Match**: `VID-0215.mp4` (Pacific Coast Shoreline & Dramatic Waves)
- **Overall Match**: `96.2%`
- **Key Scenes**:
  - `00:00 – 00:28`: Crashing surf over coastal sea rocks
  - `01:10 – 01:35`: Golden hour horizon sunset panorama

---

### Scenario 5: Luxury Handbags & Studio Lighting
- **Natural Language Query**:
  > `"Handbag product close-ups with clean lighting."`
- **Top Match**: `VID-0598.mp4` (Luxury Handbags & Leather Goods)
- **Overall Match**: `95.1%`
- **Key Scenes**:
  - `00:18 – 00:38`: Macro stitch detail under diffuse softbox lighting
  - `00:50 – 01:12`: Hardware clasp & leather finish rotation

---

### Scenario 6: Architectural Workspace & Daylight
- **Natural Language Query**:
  > `"Office workspace interior with natural daylight."`
- **Top Match**: `VID-0149.mp4` (Contemporary Studio Workspace & Interior)
- **Overall Match**: `93.7%`
- **Key Scenes**:
  - `00:00 – 00:24`: Wide floor-to-ceiling daylight architectural pan
  - `00:42 – 01:04`: Collaborative table arrangement

---

## Interactive Features on Video Detail Screen (`/video-library/:videoId`)

1. **Integrated Video Player**: HTML5 video playback with play/pause, volume slider, fullscreen, seeking, and playback speed control.
2. **Timeline Scrubbing & Scene Synchronization**:
   - Draggable playhead indicating current playback timecode.
   - Orange-highlighted segment blocks on the timeline representing matching scenes.
   - Clicking any timeline segment immediately seeks the player to that timestamp.
3. **Scenes Carousel & Browser**:
   - `Scenes (3 of 12)` horizontal carousel with navigation arrows.
   - `View all scenes (12)` slide-out drawer with real-time text filter and sorting by timecode or relevance score.
4. **Multi-Scene Selection & Timestamp Export**:
   - Multi-select scene checkboxes.
   - Sticky floating selection toolbar:
     - **Copy Timestamps**: Formats selected scene timestamps to clipboard.
     - **Export CSV**: Downloads structured CSV with scene metadata.
     - **Export JSON**: Downloads structured JSON payload for NLE (Premiere, DaVinci Resolve, Final Cut).
5. **Interactive Transcript**:
   - Timestamp pills that immediately jump the video player to the corresponding scene when clicked.
6. **AI Assistant Refinements**:
   - Right-side collapsible AI panel with resize handle.
   - Dynamic query interpretation card (Subjects, Actions, Locations, Shot Types).
   - Instant refinement chips to narrow scenes.
