---
description: Review this branch's changes against the project's API checklist
argument-hint: "[base ref, default main]"
allowed-tools: Read, Grep, Glob, Bash(git diff:*), Bash(git status:*), Bash(git merge-base:*), Bash(npm test), Bash(npm run lint)
---

Review the changes on this branch against a base ref. Do not edit any files.

Base ref: "$ARGUMENTS" (if empty, use `main`; if `main` does not exist locally, use `origin/main`).

Find the merge base with `git merge-base <base> HEAD`, then run `git diff <merge-base>` to see committed and uncommitted changes. Run `git status --short` and read any untracked files too.

Check each item that applies:

1. Data access goes through `db/store.js`; routes hold no state.
2. There is one route file per resource, mounted in `server.js`.
3. Bad input returns `400` and a missing record returns `404`.
4. Every error body is exactly `{ "error": "message" }`.
5. Each new or changed endpoint has tests for success and for each error status.
6. `docs/api.md` matches the behaviour.
7. No secrets or unrelated files are included.

Then run `npm run lint` and `npm test`.

Reply with a table of item, result (pass / fail / n/a) and evidence as `file:line`. Follow it with the fixes needed, most serious first, and end with one line: ready or not ready for a PR.
