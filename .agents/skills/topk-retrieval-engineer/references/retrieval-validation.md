# Retrieval validation

For AI searches verify: the backend is healthy, the query uses a real indexed field, returned IDs exist in the seed catalog, records are not limited to an arbitrary sample, and the result score is the native TopK semantic similarity. Check a relevant query, an exact filename, a semantically unrelated query, and a query with no hits. Also test current-video scope and category/people filters.

Build success is not retrieval proof. A passing TypeScript build does not prove TopK connectivity or ranking correctness.
