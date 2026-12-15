# Notes

How Claude is wired into this project, and why.

## Before you use it on a fresh clone

1. Run `npm install`. The lint hook uses the project's own ESLint, and skips linting without a warning if it isn't installed.
2. Install [uv](https://docs.astral.sh/uv/), which provides the `uvx` command that starts the fetch server.
3. Run `claude` in the project folder and accept the trust prompt, and approve the `fetch` server if asked. Until the folder is trusted, Claude Code ignores the permission rule in `.claude/settings.json`.

## Server: `fetch`

I connected `mcp-server-fetch` at project scope in `.mcp.json`. It lets Claude read web pages, which is useful here because the API depends on Express and Claude can check the current docs instead of relying on memory. It needs no key, so there is no secret to manage.

The permission rule allows one tool, `mcp__fetch__fetch`, rather than the whole server. If the server gains other tools later, they will still need approval.

I used it to check every `res.*` call in `routes/` against the Express 4 docs. They all matched.

## Skill: `add-endpoint`

Adding an endpoint here always takes the same steps: store helper, route handler, tests, `docs/api.md`, then lint and tests. The skill writes those down along with the project's validation and error format.

The description names the action (add, create or implement an endpoint or route), gives example requests, and says what it is not for (reviewing, fixing or only testing an existing endpoint). To test it, I asked for "a DELETE /users/:id endpoint that removes a user" without naming the skill. It fired, and the result had the route, tests and docs, with lint and tests passing. I removed that endpoint afterwards because this branch is only about the wiring.

## Command: `/review-changes`

It reviews the branch against the project checklist, runs lint and tests, and gives a verdict on whether it's ready to push. It's worth a shortcut because the same checks apply before every push. It takes an optional base branch through `$ARGUMENTS`, for example `/review-changes develop`, and uses `main` if that is blank.

I ran it on the trial endpoint plus a deliberate error in `routes/health.js`. It filled in the checklist, found the error and said the branch was not ready to push.

## Hook: lint after edits

The hook reacts rather than prevents. It runs on `PostToolUse`, matches `Edit|Write|MultiEdit`, and lints the `.js` file Claude just changed. If ESLint finds errors, the script exits with code 2, which sends them back to Claude to fix. I chose `PostToolUse` because a file can only be linted once the edit exists. CI runs the same lint, so this catches problems earlier.

To test it, I had Claude add a line using an undefined variable. The hook reported `'startTime' is not defined`.

## Headless run

I ran the Express docs check above with nobody watching:

```
claude -p "Using the fetch tool, read the Express 4 API reference and check that every res.* method in routes/ matches it. Do not edit any files. ..." --allowedTools "mcp__fetch__fetch" "Read" "Grep" "Glob" --max-turns 12
```

(The prompt is shortened here.) The task only needs to read the docs and the code, so I pre-approved one web tool and three read-only file tools. I did not pre-approve `Edit`, `Write` or `Bash`, so it had no approval to change files, and `--max-turns` stops it running on indefinitely.
