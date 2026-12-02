# NOTES

## MCP server: `fetch`

Added a credential-free fetch MCP server for pulling in API reference docs
(e.g. Express/Node docs) while working in this repo.

**Choice:** [`fetch-mcp`](https://www.npmjs.com/package/fetch-mcp) (npm, run via `npx -y fetch-mcp`).

**Why this one:**
- No API key / auth required — just does HTTP GET and converts HTML to
  Markdown, which is all that's needed to read an API reference page.
- Runs via `npx`, which is already available in this environment (no `uv`/`uvx`
  or Python tooling installed, so the official Python-based
  `mcp-server-fetch` reference server wasn't a fit without extra setup).
- Ruled out alternatives that need credentials, e.g. `tavily-mcp` (requires a
  Tavily API key for search).
- Ruled out heavier browser-automation fetchers (e.g. `fetcher-mcp`, which
  drives Playwright) since a plain HTTP fetch is sufficient for reading
  reference pages and has a smaller footprint.

**Scope:** added with `claude mcp add fetch -s project -- npx -y fetch-mcp`,
which writes to the project-level `.mcp.json` (checked into git) rather than
user/local config, so the whole team gets the same server automatically when
they open this repo in Claude Code.

**Permission:** `.claude/settings.json` sets
`permissions.allow: ["mcp__fetch__fetch_url"]`, allow-listing only that one
tool from the server. `fetch-mcp` exposes a single tool, `fetch_url` (fetch a
URL and return it as Markdown/text/image), so this rule is also the full
extent of what the server may do — it can't do anything beyond fetching and
converting a given URL.

## Project skill: `add-route`

Added `.claude/skills/add-route/SKILL.md`, encoding this repo's established
pattern for adding/changing a resource: one router file per resource mounted
in `server.js`, validation via `400`/`404` with `{ "error": "<message>" }`,
all state through `db/store.js`, and tests using `node:test` + `supertest`
with `store.reset()` in `beforeEach`.

**Trigger check:** confirmed the skill auto-invokes without being named. Gave
the plain request "Add a new `/tasks` resource to the API — list all tasks,
get one by id, and create a task with a `title` field. Include tests." (no
mention of the skill), and it fired automatically based on its description,
before any route code was written — the implementation it produced followed
the skill's conventions and passed lint/tests. That app change was discarded
afterward since it was only a trigger test, not part of this PR's scope.

## Custom command: `/commit-and-push`

Added `.claude/commands/commit-and-push.md`. It's worth a shortcut because
"stage, write a Conventional Commits message per the global git rules, push,
handle no-upstream/no-changes" is a multi-step sequence I was repeating
verbatim on every request — a command collapses that into one invocation
with a fixed, reviewed procedure instead of re-deriving it each time.

## Hook: ESLint auto-fix on edit

Added a `PostToolUse` hook (`.claude/settings.json`) on the `Write|Edit`
matcher: after Claude writes or edits a file, it runs `npx eslint --fix` on
that file if it's `.js` (this project has no Prettier, so ESLint's `--fix` is
the only formatter available). It's purely reactive — it cleans up after an
edit already happened, it doesn't block or approve anything beforehand.

## Headless run, locked down

Ran `claude -p "Summarize in one sentence what db/store.js does." --allowedTools "Read" --disallowedTools "Write,Edit,Bash"`
— a non-interactive, single-prompt invocation. Locked down to `Read` only
(no `Write`/`Edit`/`Bash`), so the run could inspect the file but had no
ability to change anything or execute shell commands.
