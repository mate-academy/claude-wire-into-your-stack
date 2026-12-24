# Notes

## MCP server and permissions
Connected the filesystem MCP server (`docs`) scoped to `./docs` in `.mcp.json` with no secrets. In `.claude/settings.json`, `permissions.allow` restricts usage to read-only operations (`mcp__docs__read_text_file`, `mcp__docs__list_directory`).

## Project skill
Added `.claude/skills/api-conventions/SKILL.md` capturing the repository's Express conventions: keeping store helpers in `db/store.js`, validating inputs (`400`) before mutations, returning `404` for missing IDs, and keeping existing test files intact.

## Custom command
Added `.claude/commands/review-endpoint.md` as `/review-endpoint` with `$ARGUMENTS` so repeated endpoint and test reviews follow the same checklist.

## Hook
Configured a `PreToolUse` hook on `Bash` in `.claude/settings.json` that prevents destructive commands (`rm -rf`, `git push --force` / `-f`) before execution. Verified by piping a simulated `rm -rf` payload and confirming it exited with `Blocked dangerous command`.

## Headless mode (`claude -p`) and blocked actions
Planned a headless `claude -p` run scoped with `--allowedTools "Read,mcp__docs__read_text_file,mcp__docs__list_directory"` to summarize `docs/api.md`; execution was blocked by `Credit balance is too low` on the account, while destructive shell commands are blocked by the `PreToolUse` hook.
