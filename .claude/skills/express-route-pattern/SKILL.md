---
name: express-route-pattern
description: Use when adding, updating, or reviewing Express API routes, request validation, error responses (400/404), or db/store.js data access helpers in this repository.
---

# Express Route Pattern

- Keep one route file per resource under `routes/` (for example `routes/users.js`).
- Keep all data reads and mutations inside `db/store.js` rather than storing state directly inside route handlers.
- Validate required request fields early and return `400` with a JSON error object `{ "error": "..." }`.
- Return `404` with `{ "error": "User not found" }` (or the matching resource name) when a requested ID does not exist.
- Match existing ESLint rules in `.eslintrc.json` and run `npm test` and `npm run lint` after changes.
