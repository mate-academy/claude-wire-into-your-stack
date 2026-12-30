# Notes

## MCP server: `docs`

**What it is:** `@modelcontextprotocol/server-filesystem`, configured in `.mcp.json` at project scope. It lets Claude list, search and read the files in `docs/`, and nothing else.

**Why it is useful here:** `docs/api.md` is the API reference. Claude can look up the documented endpoints and error format before it changes a route or a test.

**When to use it:** For questions about documented API behaviour, such as "What does the API reference say about `GET /health`?"

**Allowed without a prompt** (`permissions.allow` in `.claude/settings.json`):

| Tool | Use |
| --- | --- |
| `mcp__docs__list_directory` | List the files in a folder |
| `mcp__docs__search_files` | Find files by name pattern, such as `**/*.md` (does not search file contents) |
| `mcp__docs__read_text_file` | Read one file |
| `mcp__docs__read_multiple_files` | Read several files at once |

**How access is limited** (server arguments in `.mcp.json`):

- `./docs` is the only allowed directory.
- `--confine-roots` keeps access inside `./docs` even if a client sends its own folders (MCP roots). Without it, those folders replace `./docs`.
- `--read-only` removes every tool that writes, edits or deletes.
- The version is pinned so that an update cannot change this behaviour unnoticed.

**Tested with:** A headless Claude Code run (2.1.358) with these arguments. The only allowed directory was `docs/`, reading `package.json` was denied, and the server offered no write tools.

**Why `--confine-roots` is included:** Claude Code also stayed inside `docs/` without it in a headless run. A test client that sent the project root did not: it could read `package.json`. With the option, the same client was denied.

These limits apply to this server only. Claude's built-in tools, such as `Read`, can still open other project files.

**Setup:** Requires Node 24 or later. Start Claude Code in the project root and approve the `docs` server the first time. Check it with `/mcp`.

## Skill: `add-route`

**What it captures:** The steps every new or changed endpoint needs, in order: store helper, route, mounting, tests, `docs/api.md`, then `npm test` and `npm run lint`. `CLAUDE.md` holds the general conventions, and the skill adds the order, the status codes and what to test.

**How the description makes it fire:** It names the task (adding or changing an endpoint or resource) and gives example requests in everyday words. It also rules out questions about existing routes.

**Tested with:** "Let clients delete a user" triggered the skill without naming it. "What does GET /users/:id return when the user is missing?" did not.

## Command: `/review-changes`

**What it does:** Reviews changes against this project's checklist: data access, validation, error format, structure, tests, docs and secrets. It also runs `npm test` and `npm run lint`. It reports problems and does not edit files.

**How to use it:**

- `/review-changes` reviews uncommitted changes.
- `/review-changes main` reviews everything that differs from `main`. The base is passed in through `$ARGUMENTS`.

**Why it is worth a shortcut:** The same review is useful before every commit and pull request, and a saved prompt checks the same points each time.

**Tested with:** A trial `DELETE` route with planted mistakes. The command found the state kept in the route, the plain-text error, the missing tests and the missing docs. With no changes, it said so and stopped.

## Hook: lint after edits

**What it does:** After Claude edits or creates a `.js` file in this project, ESLint checks that file. Errors go back to Claude, so it can fix them straight away.

**The three choices** (in `.claude/settings.json`):

- **Event:** `PostToolUse`. The hook reacts, because a file can only be linted once the edit is made. It does not prevent or undo the edit.
- **Matcher:** `Edit|Write`, the tools Claude normally uses to change files. Changes made through shell commands are not checked.
- **Command:** `.claude/hooks/lint-edited-file.js`, run with Node so that it works on Windows, macOS and Linux.

**What the result means:**

- **Clean file, or not a `.js` file in the project:** Nothing is reported.
- **ESLint errors:** The errors are sent to Claude. Warnings alone, such as unused variables, are not reported, which matches `npm run lint` passing on warnings.
- **ESLint missing or broken:** The user sees a message, and work continues.

**Setup:** Run `npm install` first, because the hook uses the project's own ESLint.

**Tested with:** Claude wrote a file that called an undefined function, and the hook reported it. An edit that left the file clean gave no message.

## Headless run: review the branch

**What was run:** `/review-changes main` on this branch, from Git Bash in the project root:

```bash
echo "/review-changes main" | claude -p \
  --tools "Read,Grep,Glob,Bash" \
  --allowedTools "Read,Grep,Glob,Bash(git status:*),Bash(git diff:*),Bash(npm test),Bash(npm run lint)" \
  --permission-mode dontAsk \
  --strict-mcp-config
```

The prompt goes through stdin because Git Bash turns a leading `/` in an argument into a file path.

**Why this task:** It has a clear end, and it only needs to read files and run the project's own checks.

**What was locked down:**

- `--tools` leaves out every other built-in tool, including `Edit` and `Write`.
- `--allowedTools` approves only reading, searching, `git status`, `git diff`, the tests and the linter.
- `--permission-mode dontAsk` denies anything that is not approved, instead of waiting for an answer.
- `--strict-mcp-config` loads no MCP servers, because the review does not need them.

**Result:** Verdict "Ready" with no problems. All 5 tests and the linter passed. Claude also tried `npm view` and `npx eslint`, which were not on the list, and both were denied.

**Checked the lock:** With the same options, a second run was told to create a file and make a commit. `Write` was not available, and the shell commands for both were denied.

**Limit:** The allowed tools in the command file and in the user's own settings also apply, so keep those narrow too. `npm test` runs whatever code is in the repo, so use this only on code you trust.
