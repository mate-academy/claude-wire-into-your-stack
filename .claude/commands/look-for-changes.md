---
description: Summarize what has changed in the repo (uncommitted work and recent commits)
allowed-tools: Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(git show:*)
---

Summarize what has changed in this repository.

## Context

- Current branch and status: !`git status --short --branch`
- Unstaged changes: !`git diff --stat`
- Staged changes: !`git diff --cached --stat`
- Recent commits: !`git log --oneline -n 10`

## Task

If $ARGUMENTS is provided, treat it as a git ref or range (e.g. `main~3..HEAD`) and summarize that instead of the default view.

Otherwise:
1. If there are uncommitted changes, read the actual diffs (`git diff` and `git diff --cached`) and summarize them.
2. If the working tree is clean, summarize the most recent commit (`git show --stat HEAD`) and the recent history above.

Format the summary as:
- **Overview** — one or two sentences on what changed and why, as far as can be inferred.
- **By area** — group changes by `routes/`, `db/`, `server.js`, tests, config/docs, etc. Name the files and describe the behavior change, not just the line counts.
- **Things to check** — anything that looks risky or incomplete: missing tests, new routes that skip validation (`400`) or `404` handling, error responses not in `{ "error": "message" }` form, data access bypassing `db/store.js`, or leftover debug code.

Keep it concise. Do not modify any files.
