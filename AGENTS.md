# TopK project instructions

## Project preservation

- Inspect the current implementation and Git status before editing.
- Preserve existing behavior outside the requested change and respect the React/FastAPI architecture.
- Avoid unnecessary dependencies, duplicated business logic, and unrelated file changes.

## Engineering standards

- Keep TypeScript and Python API contracts aligned.
- Validate data before rendering and handle service failures explicitly.
- Never fabricate assets, scene IDs, timestamps, retrieval scores, or export results.

## TopK standards

- Read `.agents/skills/topk/SKILL.md` before changing retrieval code.
- Use the supported `topk-sdk` Python API and inspect actual collection schemas.
- Keep indexing complete and consistent; use TopK native semantic indexes or genuine stored embeddings, never synthetic vectors.
- Return honest no-result and degraded-service responses.

## Product standards

- Metadata search is a local exact/structured lookup and remains separate from AI search.
- AI results must come from genuine TopK retrieval; scores appear only on matched AI results.
- Every visible control must have a meaningful action and preserve TopK's existing visual identity.

## Git safety

- Never discard uncommitted changes.
- Do not commit, push, merge, or deploy unless explicitly requested.
