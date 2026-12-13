# Notes: Wire Claude into Your Stack

## 1. Project-Scoped MCP Server (`.mcp.json`)
- **Choice**: `context7` (`@upstash/context7-mcp`)
- **Why**: Provides up-to-date library documentation (such as Express APIs) directly inside Claude Code without requiring API keys or secrets in the repository.
- **Permissions**: Explicitly allow-listed only read-only tools (`mcp__context7__resolve-library-id`, `mcp__context7__query-docs`) in `.claude/settings.json` instead of granting blanket server access.

## 2. Project Skill (`.claude/skills/code-review/SKILL.md`)
- **Choice**: `code-review`
- **Why**: Encodes this repository's review standards (Express `routes/` validation, consistent JSON error responses, and `tests/` coverage) into a reusable skill. The description targets code/diff/PR reviews so it triggers automatically without naming the skill.

## 3. Custom Command (`.claude/commands/pr-ready.md`)
- **Choice**: `/pr-ready`
- **Why**: Standardizes pre-PR hygiene by checking `git status`, inspecting `git diff --cached`, `git diff`, and untracked file contents for accidental secrets, and drafting a PR summary and commit message.

## 4. Project-Scoped Hook (`.claude/settings.json`)
- **Choice**: `PreToolUse` hook on `Bash`
- **Why**: Acts as a preventive guardrail before tool execution, blocking destructive commands (`git push --force`, `rm -rf`) with exit code `2` while allowing safe commands to proceed.

## 5. Headless Execution (`claude -p`)
- **Task**: Pre-PR configuration audit (`claude -p "Check git status and list the files we added under .claude and project root." --allowedTools "Bash(git status:*)" "Read" "Glob"`).
- **Why these tools were sufficient**: The task only required read-only inspection of repository state and added configuration files. Restricting access to `Bash(git status:*)`, `Read`, and `Glob` prevented any file writes, destructive shell commands, or network calls, ensuring safe unattended execution under least privilege.
