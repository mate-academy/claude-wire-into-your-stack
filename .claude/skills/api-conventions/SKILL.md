---
name: api-conventions
description: Use when adding or modifying Express routes in routes/, store helpers in db/, or tests in tests/ following 400 validation and 404 not-found conventions.
---

# API Conventions

- Keep data access inside `db/store.js` and export new helpers explicitly.
- Validate request bodies before calling store mutations and return `400` with a clear JSON error on missing/invalid fields.
- Return `404` when a requested resource ID does not exist; never let missing records crash the server.
- Keep existing test files intact unless the task explicitly asks to add coverage.
