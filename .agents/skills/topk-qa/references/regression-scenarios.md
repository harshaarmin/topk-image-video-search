# Regression scenarios

Images: empty metadata query, exact filename/ID, category/color metadata query, AI semantic query, unrelated AI query, TopK unavailable, and AI result score visibility.

Videos: empty metadata query, filename/ID query, AI scene query across all videos, the same query scoped to one video, no-result AI query, marker seek to the returned `startSeconds`, and export truthfulness when FFmpeg is unavailable.

For each scenario record request payload, HTTP status, result IDs/counts, whether scores are present, and the actual command or browser flow used.
