# Notes: wiring Claude Code into this project

## MCP server
I connected the official filesystem MCP server as `docs` in `.mcp.json`, scoped to `./docs` only. `docs/api.md` is the API reference that every endpoint change has to update, so this gives Claude a narrow, purpose-built way into the docs and nothing else. The permission rule in `.claude/settings.json` pre-approves just two read tools, `mcp__docs__read_text_file` and `mcp__docs__list_directory`. Any write or move through the server still asks first. I used it to list `docs/` and read the top of `api.md`, and neither call needed approval.

The server package is a pinned devDependency (`@modelcontextprotocol/server-filesystem@2.4.2`), and `.mcp.json` starts it with `node node_modules/.../dist/index.js`. My first version used `cmd /c npx -y …`, which only works on Windows. Plain `npx` wouldn't fix it, because native Windows can't start `npx` without `cmd /c`. `node` starts the same way on Windows, macOS and Linux, and the lockfile fixes the version, where `npx -y` fetched the newest release on every start. The cost is that you need `npm ci` before the server can start, which you already need for the tests.

## Skill
`add-api-endpoint` captures the steps every endpoint goes through here: a store helper in `db/store.js`, a route file that returns `{ "error": "message" }` with 400/404, mounting in `server.js`, a `node:test` + supertest test file, the `docs/api.md` entry, then test and lint. The description starts with "Use when adding or changing an HTTP endpoint" and names the words a request would contain (GET/POST/PUT/PATCH/DELETE, `/users`, a new resource under `routes/`). It lists what the skill covers so Claude can see it matches, and ends with a "Not for" line so it stays quiet on test-only, lint, CI, docs or config changes. To confirm it fires, I gave a headless run a request that didn't name the skill ("Add a DELETE endpoint for users…"). Its first action was `Skill(add-api-endpoint)`.

## Command
`/review-conventions` checks the branch's diff against the 8 project rules (route files, store-only data access, validation, error format, status codes, tests, docs, passing checks) and returns a pass/fail table. It's worth a shortcut because it's the same long prompt before every merge. As a command it runs identically each time, takes an optional base ref, and its `allowed-tools` frontmatter keeps it read-only.

## Hook
A `PreToolUse` hook on `Bash|PowerShell` runs `.claude/hooks/guard-git-push.js`. It **prevents** rather than reacts: plain force pushes (`--force`, `-f`, `+refspec`) and pushes to `main`/`master` are blocked before they run (exit code 2), while `--force-with-lease` and pushes to feature branches still go through. I chose this over an auto-formatter because the project has no formatter to run, and a push can't be undone after the fact. I triggered it on purpose with dry-run pushes through both shells, and both were blocked.

Review feedback showed my first version treated every word after `push` as a target. So `git push --force-with-lease=refs/heads/main origin feature`, `git push -o main origin feature` and even `echo "…git push origin main"` were wrongly blocked. The script now reads the arguments the way git does. It only checks commands that start with `git` (after any `VAR=value` prefixes), and it skips git's global options and push options, including the values of `-o`, `--push-option`, `--repo`, `--receive-pack` and `--exec`. It treats the first remaining word as the remote and checks only the refspecs after it. A target is the part after `:` (or the whole refspec), with `refs/heads/` removed. `tests/guard-git-push.test.js` runs 25 block/allow cases with `npm test`, so these false positives can't come back unnoticed. One known limit: a bare `git push` or `git push origin HEAD` while on `main` isn't caught, because the guard reads the command, not the current branch.

## Headless run
I ran `claude -p "/review-conventions"` with `--allowedTools` limited to `Bash(git diff:*)`, `Bash(git status:*)`, `Bash(npm test)`, `Bash(npm run lint)`, `Read`, `Grep` and `Glob`. That means no edits, no general shell, and no push or commit. I also set `--permission-mode default`, `--strict-mcp-config` (no MCP servers), `--max-turns 15` and `--output-format json`. It returned "Ready to merge". Two compound commands (a `cat` loop, and `npm test | tail`) were denied, and Claude fell back to `Read` and plain `npm test`/`npm run lint`. On Windows Git Bash it also needs `MSYS_NO_PATHCONV=1`, or the leading `/` of the command gets rewritten into a file path.

## Where it's committed
Everything is committed on the `add-endpoint-skill` branch:

| Piece | Files | Commit |
|---|---|---|
| Skill | `.claude/skills/add-api-endpoint/SKILL.md` | `bc1efa8` |
| Command | `.claude/commands/review-conventions.md` | `a9dfe4b` |
| Server, permission rule, hook, notes | `.mcp.json`, `.claude/settings.json`, `.claude/hooks/guard-git-push.js`, `NOTES.md` | `dcf4e1b` |
| Review fixes: hook argument parsing, cross-platform server | `.claude/hooks/guard-git-push.js`, `tests/guard-git-push.test.js`, `.mcp.json`, `package.json`, `package-lock.json`, `NOTES.md` | see the PR's latest commit |

## Fresh-checkout check
Before opening the PR I cloned the pushed branch into an empty folder, ran `npm ci`, and repeated all three checks headless. The skill fired on an unnamed "add a DELETE endpoint" request, `/review-conventions` returned "Ready to merge", and the hook blocked `git push --dry-run origin main`. One thing to know: until someone accepts Claude Code's trust dialog for a new checkout, it ignores the `permissions.allow` entries in `.claude/settings.json`. So the docs-server permission rule takes effect only after the first interactive start. The hook ran either way.
