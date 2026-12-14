# Notes

## MCP server: `memory`
I connected `@modelcontextprotocol/server-memory` at project scope in `.mcp.json`. It lets Claude keep facts about the project, such as conventions, between sessions, and it needs no credentials. The permission rule pre-approves only the read tools (`read_graph`, `search_nodes`, `open_nodes`), so writing and deleting are not pre-approved. The memory file path comes from the `CLAUDE_MEMORY_FILE` environment variable, so it works on any operating system.

Before starting Claude Code, set `CLAUDE_MEMORY_FILE` to an absolute file path in a folder that exists:

```bash
# macOS / Linux (add to your shell profile)
export CLAUDE_MEMORY_FILE="$HOME/claude-memory.jsonl"
```

```powershell
# Windows PowerShell (saved for your user; restart the terminal and editor afterwards)
[Environment]::SetEnvironmentVariable("CLAUDE_MEMORY_FILE", "$env:USERPROFILE\claude-memory.jsonl", "User")
```

There is no default. If the variable is unset, Claude Code warns that it is missing and passes the text `${CLAUDE_MEMORY_FILE}` to the server unexpanded, so set it first.

## Skill: `api-doc-update`
It captures a repeated task: keeping `docs/api.md` in step with the application when the base URL or endpoints change. The description names that file and those two triggers, and excludes other API documents, so that unrelated requests don't activate it.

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
