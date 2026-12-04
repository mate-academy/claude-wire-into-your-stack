---
description: Review changed code against this API's conventions checklist (optional base ref, default main)
argument-hint: [base-ref]
allowed-tools: Bash(git diff:*), Bash(git status:*), Bash(git log:*), Bash(npm test), Bash(npm run lint), Read, Grep, Glob
---

Review the changes on this branch against the Course API conventions.

Base ref to compare against: `$ARGUMENTS` (if that is empty, use `main`).

1. Run `git diff <base>...HEAD --stat` and `git diff <base>...HEAD`, and `git status --short` for uncommitted work. Only review the changed lines and the code they touch.
2. Check each changed route, store or test file against this checklist, citing `file:line` for every finding:
   - [ ] One router file per resource in `routes/`, and each new router is mounted in `server.js`
   - [ ] Routes read and write data only through `db/store.js`, with no state kept in the route file
   - [ ] Input is validated in the route, with `400` on bad input and `404` when a record is missing
   - [ ] Every error response is exactly `{ "error": "message" }`
   - [ ] Every new or changed endpoint has a supertest test in `tests/` that covers its success and error paths
   - [ ] `docs/api.md` describes every new or changed endpoint
   - [ ] No secrets, `.env` files or `.claude/settings.local.json` are committed
3. Run `npm run lint` and `npm test` and report the results.

Output a short report:
- **Verdict:** ready / needs changes
- **Checklist:** each item ✅, ❌ or n/a, with one line of evidence
- **Findings:** a numbered list, most important first, each with `file:line` and a concrete fix

Do not edit any files. This command only reviews.
