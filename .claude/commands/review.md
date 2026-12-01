---
description: Review changes against this project's conventions (CLAUDE.md checklist)
argument-hint: [base branch, default main]
allowed-tools: Bash(git diff:*), Bash(git log:*), Bash(npm test), Bash(npm run lint), Read, Grep, Glob
---

Review the changes on this branch compared with the base branch `$1` (use `main` if no branch was given).

1. Run `git diff <base>...HEAD --stat` and then read the full diff.
2. Check each changed file against the project conventions in CLAUDE.md:
   - One route file per resource, mounted in `server.js` under its base path
   - All data access goes through `db/store.js`; no state held in routes
   - Input validated in the route; `400` on bad input, `404` when a record is missing
   - Error responses are JSON in the shape `{ "error": "message" }`
   - New or changed endpoints have tests in `tests/` and an entry in `docs/api.md`
3. Run `npm run lint` and `npm test` and report the results.

Report back as a short checklist: ✅ / ❌ per convention, with file:line for every ❌ and a one-line suggested fix. End with a verdict: **ready to merge** or **needs changes**. Do not edit any files.