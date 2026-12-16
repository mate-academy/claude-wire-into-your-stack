# NOTES: wiring Claude into the Course API

## 1. Server (MCP)

**What:** the official filesystem server (`@modelcontextprotocol/server-filesystem@2.4.3`, version pinned), registered as `docs` in the committed `.mcp.json` and pointed at `./docs`. It needs no credentials and runs through `npx`, so anyone with Node can use it. `enabledMcpjsonServers: ["docs"]` in `.claude/settings.json` approves it for the whole team.

**Why it's useful here:** `docs/api.md` is the API contract. Each route change needs a check that the docs still match the code, and this server lets Claude read the docs as their own source.

**Permission rule:** `permissions.allow` lists only the three read-only tools: `mcp__docs__read_text_file`, `mcp__docs__list_directory` and `mcp__docs__search_files`. I did not allow the whole server, so `write_file`, `edit_file`, `move_file` and the other tools still ask first, or are denied in a headless run.

**Used on:** checking `docs/api.md` against `routes/users.js` and `routes/health.js` (see section 5). All 5 endpoints matched. It also found one real inconsistency: `POST` rejects an empty `name`, but `PUT` accepts one.

**What I learned:** Claude Code sends the server its own "roots" (the folders it may access). The filesystem server lets those roots replace its CLI argument. In an ordinary session it therefore saw the whole project, not only `./docs`. The allow list is the real limit: only read tools run without asking. A fetch server would avoid this.

## 2. Skill: `express-endpoint`

**What it captures:** how an endpoint is written in this repo:
- one router per resource, mounted in `server.js`
- all state goes through `db/store.js`, with missing records returning `undefined`/`false`
- `400`/`404` responses with a `{ "error": "message" }` body; `201` for a create, `204` for a delete
- supertest tests with `store.reset()`, one per branch
- an entry in `docs/api.md`
- `npm test` and `npm run lint` must pass

**How the description fires:** it starts with the trigger ("adding, changing or removing an HTTP endpoint or resource in this Express course API, anything under `routes/`"). It gives three example requests in the words a person would use, and ends with a "Not for…" clause so it stays quiet for general questions and refactors.

**Confirmed:** in a scratch worktree I asked *"Add an endpoint that lets clients delete a user by id."* without naming the skill. The first tool call was `Skill(express-endpoint)`. The result followed it: `deleteUser` in the store, `204`/`404`, two tests and a docs entry. All 7 tests passed.

## 3. Command: `/review-conventions [base ref | files]`

**What:** reviews the branch (default `main...HEAD` plus uncommitted changes), a given ref, or given files against the 7-point checklist from `CLAUDE.md`. It then runs `npm run lint` and `npm test` and returns a PASS/FAIL table with file:line evidence and a list of fixes. `$ARGUMENTS` sets the scope. Its frontmatter `allowed-tools` gives it only `git diff/status/log`, `npm test`, `npm run lint`, Read, Grep and Glob, and the prompt tells it not to edit.

**Why a shortcut:** this is the review I run before every PR on this repo, and typing the checklist each time leads to skipped items.

**Confirmed:** running it on the DELETE change from the skill test produced the full table, 7/7 tests and clean lint. One thing I found: in a headless `dontAsk` run, a slash command counts as a `Skill` call, so it needs `--allowedTools "Skill(review-conventions)"`.

## 4. Hook: lint gate after edits

**What:** `PostToolUse` with the matcher `Edit|Write|MultiEdit` runs `node .claude/hooks/lint-on-edit.js`. The script reads the hook JSON from stdin. For a `.js` file inside the project (not `node_modules`) it runs `eslint --fix <file>`. If errors remain, it exits `2`, which sends the ESLint output back to Claude so it fixes them before moving on. It is plain Node, so it works on Windows, macOS and Linux.

**React or prevent:** it reacts, on `PostToolUse`. The point is that no edited file is left in a state that fails `npm run lint`, which is the same gate CI uses.

**Confirmed:**
- Fed a file containing `undefinedThing();`, the hook exited 2 with `'undefinedThing' is not defined (no-undef)`.
- A clean file exited 0.
- In the skill test run, `PostToolUse:Edit` fired after each of the 4 edits.
- `--fix` changes little in practice, because few rules in ESLint 9's recommended set can auto-fix. So this hook acts mainly as a gate.

## 5. Headless run

```bash
claude -p "Using the docs MCP server, read docs/api.md and compare it with routes/users.js and routes/health.js. Report each endpoint as MATCH or DRIFT with a one-line reason. Do not edit any files." \
  --tools "Read" \
  --allowedTools "mcp__docs__read_text_file" "mcp__docs__list_directory" "Read" \
  --strict-mcp-config --mcp-config .mcp.json \
  --permission-mode dontAsk
```

**What I locked down:**
- `--tools "Read"`: Read is the only built-in tool that exists, so there is no Bash, Edit or Write. My first attempt used only `--allowedTools`, and Claude still used `Bash` and `Grep`, because settings outside this repo already allowed them. `--allowedTools` only pre-approves tools; it doesn't remove the others.
- `--strict-mcp-config --mcp-config .mcp.json`: only the project's `docs` server loads, none of my personal connectors.
- `--allowedTools`: only two read-only docs tools plus `Read`.
- `--permission-mode dontAsk`: anything else is denied rather than waiting for a prompt that nobody will answer.

**Result:** all 5 endpoints `MATCH`. The run recorded 2 permission denials (`read_multiple_files` and `list_allowed_directories`, which I had not allowed), so the lockdown was enforced.
