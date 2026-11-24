---
name: topk-retrieval-engineer
description: Design, implement, debug, or review TopK collection schemas, ingestion, semantic/BM25/vector/hybrid queries, filters, ranking, and retrieval quality in this repository.
---

# TopK retrieval engineer

Use this skill for any change to `server/topk_service.py`, retrieval endpoints, collection schemas, indexing, or AI result ranking.

## Required workflow

1. Read the existing `.agents/skills/topk/` skill and only then inspect the current schemas and SDK version.
2. Confirm the actual collection fields before writing a query. Use supported `topk-sdk` methods; never infer field names from UI types.
3. Prefer TopK `semantic_index()` for managed semantic + BM25 retrieval. Use `vector_index()` only with genuine embeddings and the correct dimension/metric.
4. Index every real record, preserve stable `_id` values, and make ingestion idempotent. Do not silently seed a partial sample or recreate a collection with a changed schema.
5. Apply metadata filters in TopK where they are part of retrieval intent; keep local metadata search separate when the user did not ask for AI.
6. Inspect returned rows and score ranges. Convert scores only when the conversion is documented and meaningful; otherwise expose the native score or omit it.
7. Return an honest empty result when no hit clears the configured relevance threshold. Never map every nearest neighbor into a match.

## Project references

- Read [collection-contract.md](references/collection-contract.md) before modifying image or scene indexing.
- Read [retrieval-validation.md](references/retrieval-validation.md) when testing ranking, thresholds, or service failure behavior.

## Never do

- Query a field that is not in the collection schema.
- Hardcode query-to-result mappings or use demo scenarios in the AI path.
- Generate synthetic hash vectors or fabricated percentage scores.
- Blindly delete/recreate existing collections.
