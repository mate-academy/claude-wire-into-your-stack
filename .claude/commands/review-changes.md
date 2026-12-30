---
description: Review changes against this project's checklist without editing anything
argument-hint: "[base branch or commit]"
allowed-tools: Read, Grep, Glob, Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(npm test), Bash(npm run lint), PowerShell(git status:*), PowerShell(git diff:*), PowerShell(git log:*), PowerShell(npm test), PowerShell(npm run lint)
---

Review the changes in this repo. Do not edit any files.

Base given by the user: "$ARGUMENTS"

- If a base is given, review everything that differs from it (`git diff <base>`), plus untracked files.
- If it is empty, review the uncommitted changes (`git diff HEAD`), plus untracked files.
- If there is nothing to review, say so and stop.

Read the changed files in full where the diff is not enough. Check each point that applies:

1. **Data access:** Routes read and write only through `db/store.js` and hold no state of their own.
2. **Validation:** Bad input returns `400`, and a missing record returns `404`.
3. **Errors:** Every error body is JSON in the shape `{ "error": "message" }`.
4. **Structure:** There is one route file per resource, mounted in `server.js`.
5. **Tests:** Each new or changed route has tests for the success case and every error status.
6. **Docs:** `docs/api.md` matches the new behaviour.
7. **Secrets:** No keys, tokens or `.env` files are included.

Run `npm test` and `npm run lint`. Run every command on its own, not joined with others, so that it matches the allowed tools.

Report in this format:

- **Verdict:** Ready, or Needs changes.
- **Problems:** Most serious first, each with `file:line`, what is wrong and how to fix it. Write "None" if there are none.
- **Checks:** The result of the tests and lint.

Report only problems you have confirmed in the code. Leave out points that passed.
