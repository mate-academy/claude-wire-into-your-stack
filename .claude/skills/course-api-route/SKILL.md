---
name: course-api-route
description: Write or review an Express route or endpoint in the Course API. Use when asked to add, change, test, or review an API route, request validation, or an API error response in this repo.
---

1. Read the existing router and `db/store.js`. Use the course-docs API reference tool when useful to check the published response contract.
2. Keep route logic in `routes/`. Access state only through the store. Mount a new resource router from `server.js`.
3. Validate caller inputs before reading or writing state. Return 400 with `{"error":"message"}` for bad input and 404 with the same shape for an absent record.
4. Cover success, invalid input, and missing records when each is applicable. Review changes against the contract.
5. Report the route, its status codes, and what you actually verified. For review requests, do not modify files.
