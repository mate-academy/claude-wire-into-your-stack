---
description: Summarize what changed on the current branch, committed and uncommitted, compared with main (or a ref you pass), grouped by area of this Express API, with notable risks and follow-ups.
argument-hint: "[base-ref, default: main]"
allowed-tools: Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(git merge-base:*), Bash(git rev-parse:*), Bash(git branch:*)
---

Summarize what changed in this project. Only read: do not edit, stage, commit or push anything.

## Scope

- Base ref: `$ARGUMENTS` if given, otherwise `main`.
- Compare from `git merge-base <base> HEAD` to `HEAD` (commits on this branch), **plus** any uncommitted and untracked changes in the working tree.

## Gather

Run read-only git commands, for example:

- `git branch --show-current` and `git status --short`
- `git log --oneline <merge-base>..HEAD`
- `git diff --stat <merge-base>...HEAD` and `git diff <merge-base>...HEAD`
- `git diff --stat HEAD` and `git diff HEAD` for uncommitted changes
- Read untracked files listed by `git status` if they matter

If there are no changes, say so in one line and stop.

## Report

Write a short Markdown summary:

1. **Overview**: 1–3 sentences on what this set of changes does and why, inferred from commits and diffs.
2. **Changes by area**: group files using this project's layout and skip empty groups:
   - API routes (`routes/`, `server.js`)
   - Data layer (`db/store.js`)
   - Tests (`tests/`)
   - Docs (`README.md`, `docs/`, `NOTES.md`, `CLAUDE.md`)
   - Claude Code setup (`.claude/`, `.mcp.json`)
   - Tooling and CI (`package.json`, `eslint.config.js`, `.github/`)
   For each, list the files and one line on what changed in behaviour, not line counts.
3. **Commits**: the commit list (`hash subject`), and note uncommitted work separately.
4. **Worth checking**: anything notable, such as:
   - endpoint or response-shape changes
   - error responses that break the `{ "error": "message" }` convention
   - route code that holds state instead of going through `db/store.js`
   - new behaviour with no test
   - permission or MCP changes
   - secrets or local-only files about to be committed

   Write "Nothing notable" if there's nothing.

Keep it concise and factual. Don't invent intent the diff doesn't support.
