# Claude project wiring

## Setup

Use Node.js 20+ and npm, with Claude Code installed and signed in. Start Claude
from the repository root. Accept the workspace trust prompt and approve the
project `docs` MCP server when asked. Project trust is local to each clone and
is deliberately not committed. First use of `npx` requires network access.

## MCP server

`.mcp.json` starts the official filesystem MCP server, pinned to version 2.4.2,
with only `./docs` as its allowed directory. This lets Claude consult the API
contract without credentials. `.claude/settings.json` automatically allows only
`mcp__docs__read_text_file`, not every tool on the server. The server also exposes
other tools, but they are not pre-approved; this is a read-only permission grant,
not a claim that the entire server has no write capability.

In the actual CLI test Claude read `docs/api.md` through MCP. It also attempted
to read `package.json` through that server; the server rejected the request
because the file is outside `docs`. The server connected successfully.

## Skill

`.claude/skills/api-route-review/SKILL.md` captures the repeated endpoint-review
workflow: router mounting, store-only data access, 400/404 JSON errors, and
node:test/supertest coverage. Its description explicitly mentions reviewing
endpoints and route conventions, with Ukrainian equivalents; it excludes UI
reviews and general documentation summaries.

Natural-language test, without naming the skill:

> Review the POST /users endpoint against this project's route conventions and identify missing negative tests. Use the docs MCP server to read docs/api.md as the contract. Do not edit files or run shell commands.

The CLI trace recorded `Skill` with `skill: api-route-review`, followed by the
MCP read. The response identified missing negative tests and distinguished
optional validation improvements from documented requirements. No application
files were changed.

## Command

`/review-changes [optional focus]` lives in `.claude/commands/review-changes.md`.
It substitutes `$ARGUMENTS`, inspects staged, unstaged and relevant untracked
changes, and reports findings and outstanding checks without editing or committing.
It is useful before every submission. I ran:

> /review-changes Focus on the new Claude configuration files.

The command inspected the new configuration and produced a review. Following
that run I clarified the hook's limited scope and told the command to run its
three Git inspections separately, using file tools for other inspection.

## Hook

`PreToolUse` matches `Write|Edit|MultiEdit` and runs the Node script
`.claude/hooks/protect-env.cjs` using `$CLAUDE_PROJECT_DIR`. It prevents those
file-edit tools from modifying `.env` and `.env.*`, except `.env.example`.
It returns a structured `permissionDecision: deny` before the write occurs.
It also checks existing symlink targets. It is a guard against accidental edits,
not a sandbox: Bash, MCP write tools, hard links, races and external programs
are outside this hook's scope. Node must be available for the hook to execute.
The existing `.gitignore` ignores `.env.example` too; no example file is added
by this task.

Direct tests covered 12 denied tool/path combinations and three allowed paths.
A real Claude CLI run then attempted to Write the harmless
`.env.hook-probe` containing `HOOK_PROBE=placeholder`. The hook denied it, Claude
reported the hook reason and stopped, and the file did not exist afterward.

## Headless task

From the repository root:

```sh
claude -p 'Use only the docs MCP read_text_file tool to read docs/api.md. Summarize the documented success and error status codes for POST /users and PUT /users/:id. Do not edit anything.' \
  --setting-sources project \
  --strict-mcp-config --mcp-config .mcp.json \
  --tools '' \
  --allowedTools 'mcp__docs__read_text_file' \
  --permission-mode dontAsk \
  --no-session-persistence
```

Only the docs read tool is pre-approved. `--tools ''` removes built-in tools,
including Bash and file writing. `dontAsk` rejects requests requiring additional
approval. `--strict-mcp-config` excludes unrelated MCP servers. The filesystem
server confines access to docs. No credentials or workstation paths are committed.
The headless run completed successfully, read docs/api.md through MCP, and returned the documented status codes without edits.
The verification runs additionally used `--output-format stream-json --verbose`
to inspect actual tool calls; those runtime logs are not part of the repository.

## Verification

`npm run lint` passes, and `npm test` passes all five tests. A fresh local clone
of the committed branch also passed `npm ci --ignore-scripts`, `npm run lint`
and all five tests. Both JSON configurations parsed successfully there, and
the committed hook returned a deny decision for a protected file. Application
code and the existing dependency lockfile are unchanged.

To repeat the workflow on a fresh checkout: install the prerequisites, trust the
project, approve the docs server, run the natural-language review above, invoke
`/review-changes`, attempt the harmless `.env.hook-probe` Write and confirm it is
blocked, then run the headless command. Do not replace observed test results with
assumptions: inspect the tool calls as well as the final text.
