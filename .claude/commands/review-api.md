---
description: Review branch changes against this project's API checklist
argument-hint: "[base branch, default main]"
allowed-tools: Read, Grep, Glob, Bash(git diff:*), Bash(git status:*), Bash(git merge-base:*), Bash(npm test), Bash(npm run lint)
---

Review the changes on this branch against the project's conventions. Do not edit any files.
Run each shell command below as its own call, without chaining, so it matches the allowed tools.

Base branch: $ARGUMENTS (if that is blank, use `main`).

1. Run `git merge-base <base> HEAD`, then `git diff <that commit>` so the review covers
   both committed and uncommitted work. Use `git status --short` to find untracked files
   and read those too.
2. Check the changes against this list:
   - **Store:** all data access goes through `db/store.js`; routes hold no state.
   - **Validation:** bad input returns `400` and a missing record returns `404`.
   - **Errors:** every error body is `{ "error": "message" }`.
   - **Routing:** one file per resource, mounted in `server.js`.
   - **Tests:** each new or changed route covers its success case and each error status.
   - **Docs:** `docs/api.md` matches the routes, including status codes.
3. Run `npm run lint` and `npm test`.

Reply with a table with one row per check: pass, fail or not applicable, with a
`file:line` for each failure. Then list the fixes needed, most important first, and
finish with one line: **Ready** or **Not ready**.
