# NOTES: wiring Claude into the Course API

## 1. Server (MCP)
I connected **`docs`**, the official filesystem server (`@modelcontextprotocol/server-filesystem`), at project scope in `.mcp.json`. It runs through `npx` and can only reach `./docs`. It needs no credentials and only Node, which the project already requires. `docs/api.md` is the contract for this API, so Claude can read it to check that code and docs still agree. The permission rule in `.claude/settings.json` allows only the two read-only tools I use, `mcp__docs__read_text_file` and `mcp__docs__list_directory`. Write tools such as `write_file`, `edit_file` and `move_file` are not pre-approved and still ask. I used it on a real task, the headless docs-drift check below. Claude read `api.md` through `mcp__docs__read_text_file` and compared it with the routes. It found no drift; the only gap was that some 200 responses aren't stated in the docs.

## 2. Skill: `express-route`
The skill (`.claude/skills/express-route/SKILL.md`) records how every endpoint is built here:
- one router file per resource, mounted in `server.js`
- all data through `db/store.js`
- validation in the route, with `400` for bad input, `404` for a missing record, and errors as `{ "error": "message" }`
- a supertest test in `tests/` that resets the store before each test
- an entry in `docs/api.md`

The description lists what users actually type: "adding, changing or removing an HTTP endpoint", the HTTP verbs, `routes/`, and "validation or status codes". It also excludes questions, lint-only fixes and config changes, so it doesn't fire on those. **Confirmed:** I asked "Add an endpoint to delete a user by id." without naming the skill. Claude invoked `Skill(express-route)` and followed all five steps (store function, route, two tests and a docs entry), and tests and lint passed. I reverted that endpoint afterwards, because this PR is wiring only.

## 3. Command: `/review-conventions [base-ref]`
`.claude/commands/review-conventions.md` reviews the branch diff against this repo's conventions checklist (taken from `CLAUDE.md`), cites `file:line` for each finding, and runs `npm run lint` and `npm test`. It returns a verdict, the checklist with ✅, ❌ or n/a, and a ranked list of findings. `$ARGUMENTS` is the base ref and defaults to `main`. Its `allowed-tools` only allow `git diff`, `git status` and `git log`, `npm test`, `npm run lint`, and reading files, and the prompt tells it not to edit. I run this before every PR, so it's worth a shortcut, and the checklist is the same for everyone. I ran it once on the DELETE endpoint: it reported "ready", all 7 tests passing, and one useful finding (an `:id` that isn't a number gives 404 rather than 400).

## 4. Hook: ESLint after every edit (reacts, PostToolUse)
- **Event:** `PostToolUse`. The goal is to fix code after it's written, not to block the edit.
- **Matcher:** `Edit|Write|MultiEdit`.
- **Command:** `node "$CLAUDE_PROJECT_DIR/.claude/hooks/lint-on-edit.js"`.

The script runs `eslint --fix` on the edited `.js` file. It ignores other file types, files outside the project, and `node_modules`. If errors remain, it exits with code 2, so Claude sees the ESLint output and has to fix it. It is written in Node, not shell, so it behaves the same on Windows, macOS and Linux. CI runs `npm run lint`, and this hook enforces the same standard during the session. **Triggered on purpose:**
- Piping a file with an undefined variable to the script gave exit 2 with the ESLint error.
- During the skill test, the hook fired after each of the 10 edits and reported "ESLint --fix clean".

## 5. Headless run
```
claude -p "Read api.md through the docs MCP server, then read routes/*.js and server.js. Report any drift between the documented endpoints and the implemented ones (missing endpoints, wrong status codes, wrong error shapes). Do not modify files. Answer as a short bullet list." \
  --allowedTools "mcp__docs__read_text_file,Read,Grep,Glob"
```
- **Allowed:** reading the docs through the MCP server, plus Read, Grep and Glob for the code. A drift report needs nothing else.
- **Locked down:** no Edit or Write, no Bash, and no other MCP tools. When the model tried `mcp__docs__list_allowed_directories`, it was refused (it appears in `permission_denials`), and the run still finished. This is safe to run on a schedule or in CI with nobody watching.

**Note for reviewers:** Claude ignores the project's `permissions.allow` until you've accepted the workspace trust dialog once, by running `claude` interactively in the repo. Claude also asks you to approve the `docs` server from `.mcp.json` on first launch. Run `npm install` first so the hook can find ESLint.
