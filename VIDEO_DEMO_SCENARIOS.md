# TopK Video Library & AI Scene Retrieval — Demo Scenarios

This document outlines the demonstration scenarios available in the TopK AI Video Library and Scene Retrieval module. Each scenario showcases semantic retrieval across 512-dimensional vector embeddings stored directly in TopK Cloud (`topk_video_scenes`) and indexed via cosine similarity with `topk-sdk` (Python).

---

## Architecture Overview

- **Storage**: Real local stock MP4 video files stored in `public/assets/videos/`.
- **Vector Engine**: TopK Cloud Vector Database (`topk.io`) with official `topk-sdk` (Python).
- **Collection**: `topk_video_scenes` indexed via `vector_index(metric="cosine")` over 512-dimensional normalized unit vector embeddings.
- **Scene-Level Precision**: Every video is partitioned into temporal scenes with start/end timestamps, descriptions, shot types, subject tags, and speech/visual transcripts.
- **API Server**: Python FastAPI backend at `/api/video-search` powered by `topk-sdk`.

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
- **Top Match**: `VID-0215.mp4` (Pacific Coast Waves & Rugged Shoreline)
- **Overall Match**: `96.2%`
- **Key Scenes**:
  - `00:00 – 00:18`: Drone aerial view of surf breaks
  - `00:36 – 00:58`: Slow-motion breaker hitting coastal boulders
