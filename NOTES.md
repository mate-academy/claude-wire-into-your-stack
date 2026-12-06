# Project 3: Claude setup notes

## MCP server
I connected the `docs` server (`@modelcontextprotocol/server-filesystem`) with project scope, so it is saved in `.mcp.json` and the whole team gets it.
It gives Claude tools to read the project documentation in `docs/`.
The permission rule in `.claude/settings.json` allows only one read-only tool: `mcp__docs__read_text_file`. Tools that write files still ask for confirmation.
Note: the server can see the whole repository (Claude Code passes the project folder to it), so limiting auto-approval to reading is important.

## Skill
`express-route` describes how routes are written in this repo: router files in `routes/`, data only through `db/store.js`, the `{ "error": "..." }` format, status codes, tests with node:test + supertest, and the docs/api.md entry.
I wrote the rules from an analysis of the real code.
Test: I asked "Add endpoint DELETE /users/:id" without naming the skill. Claude used it on its own: added the handler with the comment, 404 in the right format, two tests and the docs entry. It even used 200 instead of the usual 204, because the skill allows only 400/404/201/200. Then I reverted the test changes.

## Command
`/changes-summary [base]` compares the branch with the base branch and writes a short summary: what changed, files, risks, and whether it is ready for a PR.
It is worth a shortcut because I check my changes before every PR, and the summary is a ready base for the PR description.

## Hook
A `PreToolUse` hook on `Bash` runs `.claude/hooks/block-dangerous.js` before every shell command and blocks `rm -rf`, `git push --force` and `git reset --hard`.
Unlike simple permissions, the hook reads the full command, so it can allow `git push` but block `git push --force`.
Test: I asked Claude to run `rm -rf ./tmp-test-folder` and the hook blocked it with "Blocked by project hook".

## Headless run
I ran `claude -p "Run the test suite with npm test and summarize ..." --allowedTools "Bash(npm test)" "Read" "Grep"`.
Allowed: only `npm test`, reading and searching code. Not allowed: editing files and any other shell command, so Claude could not change anything.
Result: all tests passed.