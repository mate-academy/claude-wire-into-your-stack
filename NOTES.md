# Notes

## MCP server: `memory`
I connected `@modelcontextprotocol/server-memory` at project scope in `.mcp.json`. It lets Claude keep facts about the project, such as conventions, between sessions, and it needs no credentials. The permission rule pre-approves only the read tools (`read_graph`, `search_nodes`, `open_nodes`), so writing and deleting are not pre-approved. The memory file path uses `${USERPROFILE}`, which is Windows-only.

## Skill: `api-doc-update`
It captures a repeated task: keeping `docs/api.md` in step with the application when the base URL or endpoints change. The description is "Use when asked to update the api document", so it fires on requests about the API document.

## Command: `/test-list`
It lists the name of every test, grouped by file, with a total, and accepts an optional filter. It is a quick way to see what is covered without opening the test files or running them.

## Hook: ESLint after edits
A `PostToolUse` hook with the matcher `Edit|Write` runs ESLint on the changed JavaScript file. It reacts rather than prevents: the edit is already made, and any errors or warnings go back to Claude to fix. It needs the dependencies installed (`npm ci`).

## Headless run
I ran a test-and-lint check headless:

```bash
claude -p "Run the tests and the linter, then summarize the results. Do not change any files." --permission-mode default --allowedTools "Read,Grep,Glob,Bash(npm test),Bash(npm run lint)"
```

I allowed only file reading and searching, `npm test` and `npm run lint`. I left out `Edit`, `Write` and general `Bash`, so it could report problems but had no approval to change anything. All 5 tests passed and lint was clean.
