# Current retrieval contract

`server/seed_data.json` is the source for 402 image assets and 64 video scenes. The TopK collections must contain all records, with the source record ID as `_id`.

AI image retrieval searches a TopK-managed semantic field built from the asset's title, category, tags, color, background, style, orientation, and filename. AI scene retrieval searches a semantic field built from title, description, subjects, actions, locations, shot types, tags, and transcript. Scene rows must retain `video_id`, `scene_number`, `start_seconds`, and `end_seconds` from the source data.

The API joins TopK hit IDs back to `seed_data.json` so the response preserves the full frontend asset/scene shape. Local metadata search does not call TopK and returns no relevance score.
