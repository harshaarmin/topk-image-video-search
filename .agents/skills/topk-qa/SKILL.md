---
name: topk-qa
description: Test or audit the TopK React/FastAPI application, especially metadata-vs-AI search separation, TopK retrieval, scene timestamps, API failures, responsive behavior, and regressions.
---

# TopK QA

Run the relevant checks and report only executed results. Distinguish TypeScript/build success from live retrieval correctness. Cover empty and irrelevant queries, exact filenames/IDs, successful and unsuccessful TopK retrieval, unavailable backend or TopK service, concurrent requests, current-video scope, real scene timestamps, normal metadata search with no scores, and unrelated existing workflows. Validate browser console/network failures and responsive/accessibility behavior when UI changes are involved.

Read [regression-scenarios.md](references/regression-scenarios.md) for the project matrix.
