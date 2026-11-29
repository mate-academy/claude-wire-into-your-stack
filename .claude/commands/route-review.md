---
description: Review a route file or diff against the Course API checklist
argument-hint: <path to route file, e.g. routes/users.js>
---

Review `$ARGUMENTS` against the project checklist in CLAUDE.md. If `$ARGUMENTS` is empty, review the uncommitted changes from `git diff` instead.

For each item, answer PASS, FAIL, or N/A, and give the line number for any FAIL:

- Data access goes only through `db/store.js`. The route holds no state.
- Missing or invalid input returns `400` with `{ "error": "message" }`.
- A missing record returns `404` with `{ "error": "message" }`.
- The error shape is exactly `{ "error": "..." }`.
- The router is mounted in `server.js` under its base path.
- A test exists in `tests/` for the new or changed behaviour, including a `400` or `404` case.
- `docs/api.md` describes the endpoint.

Then run `npm run lint` and `npm test` and report the result. End with a short list of the fixes you would make, in priority order. Do not edit any files.
