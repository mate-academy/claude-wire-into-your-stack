# Notes: wiring Claude into this repo

## Server: Context7
I connected Context7 at project scope, so it's in the committed `.mcp.json`. It pulls current docs for the libraries this repo actually uses: Express 4, supertest, node:test and ESLint 9's flat config. That matters more than it sounds. Claude's memory of Express mixes up 4 and 5, and node:test is new enough that it sometimes reaches for Jest-style APIs that don't exist. With Context7 it can check instead of guessing. It needs no API key, so there's no secret to keep out of the file.

Two small decisions in `.mcp.json`: the version is pinned (`@upstash/context7-mcp@4.9.1`) so everyone runs the same thing and an update can't change behaviour under us, and it starts with plain `npx` so it works on Windows, macOS and Linux. My first version used `cmd /c npx`, which only exists on Windows. If plain `npx` ever won't start on a Windows machine, the fix belongs in that person's local-scope config, not in the shared file.

The permission rule allows exactly its two tools, `mcp__context7__resolve-library-id` and `mcp__context7__query-docs`. Both are read-only lookups, I checked that against the server's own tool list rather than trusting a blog post. I didn't allow the whole server with a wildcard, so if a future version adds a tool, Claude has to ask before using it.

## Skill: add-api-route
The thing this repo repeats is how an endpoint gets built: store function in `db/store.js` first, the route calls it, ids go through `Number()`, input is validated in the route, errors are JSON `{ error }` with 400 for bad input and 404 for not found, tests use supertest on top of `store.reset()` and cover happy path, 404 and 400, `docs/api.md` gets the new endpoint, and lint + tests have to pass. That's all in `.claude/skills/add-api-route/SKILL.md` as steps.

For the description I named the exact kind of request with real examples ("add DELETE /users/:id", "add a PATCH route", "a new resource like /notes") and said what it's NOT for: test-only, docs, config or CLAUDE.md changes. A vague "helps with the API" would fire on half of what I ask, the exclusions are what keep it quiet the rest of the time.

## Command: /review-diff
`/review-diff` checks my changes against this project's rules before I commit: store-only data access, `Number()` ids, the error format, one route file per resource, CommonJS and single quotes, no new deps, tests and a `docs/api.md` entry for new endpoints. Then it runs lint and tests and answers in a fixed format: verdict, numbered problems with file:line, test/lint result. It takes an optional base branch through `$ARGUMENTS` (`/review-diff main`), otherwise it looks at what's uncommitted.

It's worth a shortcut because it's the same long prompt every time and I'd skip half the checklist typing it by hand. It's read-only on purpose: its `allowed-tools` only cover git diff/status, npm test and lint, and the prompt says not to touch files.

## Hook: lint every edited file
It reacts rather than prevents: `PostToolUse`, matcher `Edit|Write|MultiEdit`, command `node "$CLAUDE_PROJECT_DIR/.claude/hooks/lint-edited-file.js"`. After Claude edits a `.js` file it runs ESLint on just that file. If there are errors it exits with code 2, which sends the ESLint report back to Claude. To be clear about what that does and doesn't do: the edit has already happened by then, so it doesn't block or undo anything, and it doesn't guarantee a fix either. It reports the problems straight after the edit so Claude sees them and can fix them in the same turn instead of me finding out in CI. If ESLint itself can't run (not installed, broken config) that's reported as an error too, so a broken lint setup can't quietly skip the check.

PostToolUse and not PreToolUse because you can't lint code that hasn't been written yet. And lint is a real gate here (CI runs lint before tests), so catching it at the moment of the edit is much cheaper than finding out after a push. I tested the script by feeding it a file using an undefined variable: it exited 2 and Claude got the ESLint message. A clean file passes through silently.

## Headless run
```
claude -p "Run the tests and the linter, then tell me in three lines whether both pass and what fails if not. Don't edit any files." --allowedTools "Bash(npm test)" "Bash(npm run lint)"
```
It's a health check I'd happily run with nobody watching. It's allowed exactly `npm test` and `npm run lint`, written as exact command patterns so they match those two commands and nothing longer (`npm test -- --something` or `npm run lint --fix` would still need approval). No Edit, no Write, no git, no other shell commands, so even if it decided to "fix" something it couldn't, and there's no way for it to push. The deny rules I added in `.claude/settings.json` (reading `.env`, force-push, `rm -rf`) still apply on top of that.
