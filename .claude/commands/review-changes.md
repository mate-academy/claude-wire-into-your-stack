---
description: Review current changes against this project's conventions
argument-hint: [optional focus area]
---

Review the uncommitted changes (`git diff` and `git diff --staged`) against the conventions in CLAUDE.md: one route file per resource, data access only via `db/store.js`, 400/404 handling, `{ "error": "message" }` responses, tests and docs/api.md updated. Run `npm run lint` and `npm test`. Report problems as a short checklist. Focus: $ARGUMENTS
