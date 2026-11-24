# Current video contract

Video metadata and 64 indexed scenes come from `server/seed_data.json`. `VideoScene` fields include `id`, `videoId`, `sceneNumber`, `startSeconds`, `endSeconds`, `title`, `description`, `subjects`, `actions`, `locations`, `shotTypes`, `tags`, and `transcript`. `/api/video-search` returns full video cards with `matchedScenes` only for AI hits; normal search returns empty `matchedScenes` and no score.
