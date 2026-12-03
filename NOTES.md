# NOTES — Wiring Claude into the Course API

Everything below is committed, so anyone who clones this branch gets the same setup.

| What | Where |
|---|---|
| MCP server | `.mcp.json` (project scope) |
| Server permission rule + hook | `.claude/settings.json` |
| Skill | `.claude/skills/add-endpoint/SKILL.md` |
| Command | `.claude/commands/review.md` → `/review` |
| Hook script | `.claude/hooks/lint-edited-file.js` |

## 1. Server: `docs` (filesystem MCP, read-only on `docs/`)
**What:** `@modelcontextprotocol/server-filesystem`, started with `npx` and limited to the `./docs` folder. It needs no credentials and no API key, so there's nothing secret in `.mcp.json`.

**Why it's useful here:** `docs/api.md` is the API's contract. The skill and the `/review` command both check that routes match it, and this server gives Claude a dedicated, sandboxed way to read and search the docs. The server itself refuses any path outside `docs/`.

**Permission rule:** `permissions.allow` lists only the three read-only tools I use: `mcp__docs__read_text_file`, `mcp__docs__list_directory` and `mcp__docs__search_files`. I didn't blanket-allow `mcp__docs`, so the write tools (`write_file`, `edit_file`, `move_file`, `create_directory`) still need approval every time. `enabledMcpjsonServers: ["docs"]` approves this one server for the project, so a teammate doesn't get a "trust this server?" prompt on a fresh clone. Only this server is approved, not every server that might be added to `.mcp.json` later.

## 2. Skill: `add-endpoint`
**What it captures:** the way every route in this repo is written. Data goes through a `db/store.js` helper that returns `undefined` when a record is missing. Validation comes first and returns `400`. A missing record returns `404`. Every error is `{ "error": "message" }` JSON. Tests use `supertest` with `store.reset()` in `beforeEach`. Every change gets a `docs/api.md` entry, and the work finishes with `npm run lint` and `npm test`. This is the checklist we kept applying by hand in the previous project.

**How the description fires:** it starts with the trigger ("Use when adding a new HTTP endpoint or changing an existing one in this Express API"). It names the place (`routes/*.js`) and gives concrete request phrasings ("add DELETE /users/:id", "add a PATCH route", "add a /posts resource"). It ends with an exclusion ("Not for edits that don't touch a route"), so it stays quiet for unrelated work such as editing the README or the ESLint config.

**How to check it:** ask *"Add a DELETE /users/:id endpoint"* without mentioning the skill. Claude should load `add-endpoint`, and the result should include a store helper, a `404`, tests and a docs entry.

## 3. Command: `/review [base]`
**What it does:** reviews the current branch's diff against a base branch (`main` by default) using the project checklist from CLAUDE.md. It runs lint and the tests, then reports **Must fix / Should fix / Looks good** with `file:line` references. It takes one optional argument through `$ARGUMENTS` (the base branch).

**Why it's worth a shortcut:** I run this before every pull request. Without the command, the prompt is a paragraph I'd retype, and I'd forget a checklist item each time. Its `allowed-tools` frontmatter limits it to read-only git commands, `npm test`, `npm run lint` and file reading, so a review can't edit code.

## 4. Hook: lint every edited JS file (PostToolUse, so it reacts)
**Event:** `PostToolUse`. It reacts after the edit rather than preventing it, because the standard is "every JS file Claude touches passes ESLint", and that can only be checked once the file exists.
**Matcher:** `Edit|Write|MultiEdit`, the tools that change files.
**Command:** `node .claude/hooks/lint-edited-file.js`. It runs `eslint --fix` on the edited file only. If problems remain, it exits with code `2`, which sends ESLint's output back to Claude so Claude fixes them in the same turn. It skips non-JS files, anything in `node_modules`, and the case where `npm install` hasn't been run yet, so it never blocks unrelated work.

**How to trigger it:** ask Claude to add a line using an undefined variable to a route file. The hook reports the `no-undef` error and Claude corrects it.

## 5. Headless run
```bash
claude -p "Use the docs MCP server to read docs/api.md, then read routes/users.js and routes/health.js. List every place where the documented behaviour and the code disagree (paths, required fields, status codes, response shape). Do not edit any files." \
  --allowedTools "mcp__docs__read_text_file" "Read" "Grep"
```
**What I allowed and why:** only reading tools. `mcp__docs__read_text_file` reads the docs through the server, and `Read` and `Grep` read the routes. There's no `Bash`, `Edit` or `Write`, and no write tools from the server. With nobody watching, the worst this run can do is read files that are already in the repo. If it tries anything else, the request is refused instead of waiting for an approval that will never come. It's a useful recurring check (doc drift), and it also exercises the MCP server on a real task.

## How this was checked
- `.mcp.json` and `.claude/settings.json` are valid JSON. The three allowed tool names match the tools the filesystem server actually exposes.
- The hook script was run with real `PostToolUse` input. A clean `.js` file exits 0. A file with an unfixable error (`no-undef`) exits 2 and prints the ESLint report. A non-JS file is skipped.
- `npm run lint` and `npm test` still pass. The app code is unchanged.
