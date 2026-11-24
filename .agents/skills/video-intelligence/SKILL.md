---
name: video-intelligence
description: Work on TopK video-library metadata search, AI scene retrieval, timestamps, timeline markers, playback synchronization, transcripts, FFmpeg exports, or video result states.
---

# Video intelligence

Use this skill for `server/main.py`, `server/topk_service.py`, `src/features/video-search/`, video contexts, scene cards, timelines, or playback.

- Keep normal metadata lookup separate from AI scene retrieval.
- Use actual indexed scene IDs, timestamps, boundaries, transcripts, and current-video scope from records.
- Only render scene markers, match scores, and Best Match state after genuine TopK hits.
- Never use a first-three-scenes fallback, invented timestamps, fabricated relevance, or simulated duration.
- Do not claim a clip was exported unless FFmpeg produced the bounded clip; a manifest is not a clip.

Read [video-contract.md](references/video-contract.md) before changing scene retrieval or playback behavior. Validate a relevant query, no-result query, current-video query, and a normal filename/ID query.
