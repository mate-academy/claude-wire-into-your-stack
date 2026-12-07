---
name: api-route-review
description: Review Express API routes in this course project for its JSON error format, input validation, store access, and matching tests. Use when asked to review an endpoint, check a route against project conventions, перевір маршрут API, or перевір обробку помилок у routes. Do not use for UI reviews or general documentation summaries.
---

# Review a course API route

1. Read CLAUDE.md, the requested route, db/store.js, server.js, docs/api.md, and the relevant tests. Review only the requested scope.
2. Check that routers export an Express router and are mounted under their resource path. Data access belongs in db/store.js, not route-local state.
3. Compare input validation and responses to the documented contract: invalid input returns 400, missing records return 404, and errors use { "error": "message" }. Distinguish documented requirements from optional improvements.
4. Check tests use node:test and supertest, reset the store before each test, and assert the relevant status and response body. Identify missing negative cases without inventing requirements.
5. Return a short verdict followed by a table: Priority | File and line | Evidence | Suggested fix. Report only supported findings; say when none exist. Finish with the most useful missing test, if any.
6. A review is read-only unless asked to implement fixes. Do not claim tests passed unless you actually ran them; identify any checks that were not run. Respond in the user's language.
