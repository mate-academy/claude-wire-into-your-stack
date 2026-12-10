# Project Notes

Short notes on the five tasks completed while wiring Claude Code into this project.

## MCP Server

We connected a project-scoped filesystem MCP server limited to `./docs` and running in read-only mode. Scoping it to the project keeps the configuration shared with the repo, and restricting it to `./docs` means Claude can read documentation without any access to source code or the ability to modify files. The `mcp__filesystem__read_text_file` permission allows Claude to call that one tool, which reads the text content of a file inside the allowed directory, without a prompt each time. We tested it by asking Claude to read a file from `./docs` through the MCP server.

## Project Skill

The `express-route` skill captures the conventions we repeat for every endpoint: one route file per resource in `routes/`, mounting it in `server.js`, all data access through `db/store.js`, input validation with `400` on bad input and `404` on missing records, JSON errors shaped as `{ "error": "message" }`, and tests in `tests/`. Its description targets tasks that add, change, fix, or review an endpoint (GET/POST/PUT/DELETE on a resource) and explicitly excludes general JavaScript questions, Git operations, and documentation-only work. We confirmed automatic activation by giving Claude an endpoint task without naming the skill and checking that the skill was loaded.

## Custom Command

`/review-file` is a useful shortcut because it turns a recurring request, reviewing a file against this project's conventions, into a single read-only command. It uses `$ARGUMENTS` to receive the path typed after the command, so `/review-file db/store.js` reviews that file without re-typing the instructions. We tested it by running it on `db/store.js`.

## Hook

We used a `PreToolUse` hook because it is preventive: it runs before the command executes, so an accidental `npm publish` can be stopped rather than reported afterward. The matcher is `Bash|PowerShell`, which covers both shells available on this Windows setup. The hook is a Node.js script that inspects the command and blocks it if it looks like an npm publish. In live tests, `npm publish --dry-run` was blocked and `echo hello` was allowed. Known limitations: the check is regex-based, so it can produce false positives (for example, a command that merely mentions `npm publish` in text), and it fails open, meaning that if the script errors or its input can't be parsed, the command is allowed through. Not every simulated hook test was verified as passing, so this should be treated as a safety net, not a guarantee.

## Headless Mode

We summarized `docs/api.md` non-interactively with `claude -p`, using `--allowedTools "Read"`, `--tools "Read"`, and `--max-turns 5`. `--tools "Read"` limits which tools exist for the run at all, while `--allowedTools "Read"` pre-approves that tool so no permission prompt blocks a non-interactive session. `--max-turns 5` caps the number of agent turns. These restrictions fit the job: summarizing a file needs only reading, so Claude cannot edit files or run commands, and the turn cap bounds cost and prevents runaway loops in scripted use.
