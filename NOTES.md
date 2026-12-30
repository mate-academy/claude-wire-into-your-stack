# How Claude is wired into this project

## Setup after cloning
- Install [uv](https://docs.astral.sh/uv/) (for `uvx`) and Node.js.
- Run `npm ci`. Without it the lint hook fails because ESLint is missing.
- Start `claude` and approve the `fetch` server when asked.

## Server: Fetch (MCP)
Configured in `.mcp.json`, pinned to `mcp-server-fetch==2026.12.25`. It lets Claude read web documentation, such as the Express guides, instead of relying on memory. `.claude/settings.json` allows only `mcp__fetch__fetch`. That tool can request any URL without a prompt, including addresses on the local network. On first use the server may install extra npm packages, which the version pin does not cover.

Used on: the Express error-handling guide, to work out how to return JSON errors for malformed requests. The page covered Express 5, while this project uses Express 4, so version-specific advice needs checking.

## Skill: `api-route`
Captures how a route is changed here: where code goes, validation and status codes, the error shape, tests, API docs and checks. The description names the actions (add, change, remove, fix a route) and excludes explanation questions and tooling work.

Checked without naming the skill: "Add a DELETE /users/:id endpoint" invoked it, and "What does the health route return?" did not.

## Command: `/review-route <file>`
Reviews one route file against the `api-route` conventions without editing it. Worth a shortcut because it is the same check before every pull request. On `routes/users.js` it found weak input validation in `POST` and `PUT`, an HTML response for malformed JSON and missing tests. These are not fixed here, since this project does not change app behavior.

## Hook: lint after edits
It **reacts**, on `PostToolUse` with the matcher `Edit|Write`, and runs `npm run lint`. On failure it exits with code 2, which sends the errors back to Claude. It cannot undo the edit, and it does not see files changed through shell commands.

Triggered on purpose with a temporary file that used an undefined variable.

## Headless run
```bash
claude -p "Run the tests and lint, and report any failures. Don't change anything." \
  --allowedTools "Read" "Bash(npm test)" "Bash(npm run lint)" \
  --permission-mode dontAsk
```

Claude could read files and run the tests and lint, in addition to what the project and user settings already allow. `dontAsk` denies anything else. In the run, a chained command that added `git status` was denied, and the two approved commands then ran separately. All 5 tests and lint passed.
