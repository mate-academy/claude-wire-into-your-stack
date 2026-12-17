---
description: Review the changes on this branch against the Course API checklist
argument-hint: "[base-ref, default main]"
allowed-tools: Bash(git diff:*), Bash(git log:*), Bash(git status:*), Read, Grep, Glob
---

Review the changes on this branch against the project checklist. Do not edit any file.

Base ref: "$ARGUMENTS". If it is empty, use `main`.

1. Run `git diff <base>` (this includes uncommitted work) and `git status --short` (for new, untracked files). Read every changed or new file in full where the diff is not enough.
2. Check each item below. Only check items that the change touches.

Checklist:
- [ ] Routes: one file per resource in `routes/`, exporting an Express router, mounted in `server.js` under its base path.
- [ ] State: routes hold no state. All data access goes through `db/store.js`; new store functions are exported and `reset()` restores seed data.
- [ ] Validation: input is checked in the route. Bad input returns `400`, a missing record returns `404`.
- [ ] Error shape: every error response is exactly `{ "error": "message" }`, no other keys, no plain-text bodies.
- [ ] Status codes: `201` for create, `204` for delete, `200` otherwise.
- [ ] Tests: each changed endpoint has a success test and a test per error code in `tests/`, using `node:test`, `supertest` and `store.reset()` in `beforeEach`.
- [ ] Docs: `docs/api.md` matches every changed endpoint.
- [ ] Hygiene: no secrets, `.env` files or `node_modules` in the change.

Report in this format:

**Verdict:** ready / needs changes

**Findings** (most severe first; write "None" if there are none):
- `file:line` — the problem — the fix.

**Checklist:** one line per item: pass, fail, or n/a.
