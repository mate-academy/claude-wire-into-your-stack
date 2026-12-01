---
description: Review the current changes (or a given file) against this project's checklist
argument-hint: "[optional file or focus, e.g. routes/users.js]"
---

Review the uncommitted changes in this repo (`git diff` plus untracked files). If a file or focus is given, review only that: $ARGUMENTS

Check each item and report it as ✅ / ❌ with a one-line reason:

1. Data access goes through `db/store.js`; no route keeps its own state.
2. Every new or changed endpoint validates input and returns `400` on bad input and `404` for a missing record.
3. All error responses use the shape `{ "error": "message" }`.
4. New behaviour has tests in `tests/` (success, 400 and 404 cases), using `supertest` and `store.reset()`.
5. `docs/api.md` matches the endpoints' actual behaviour.
6. `npm test` and `npm run lint` pass (run them).
7. No secrets, `.env` contents or debug leftovers (`console.log`) were added.

Finish with a short list of the fixes needed, most important first. Don't change any files.
