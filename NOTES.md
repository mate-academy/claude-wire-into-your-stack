# Notes: Wire Claude into Your Stack

## 1. Project-Scoped MCP Server (`.mcp.json`)
- **Choice**: `context7` (`@upstash/context7-mcp`)
- **Why**: Provides up-to-date library documentation directly inside Claude Code without requiring API keys or secrets in the repository.
- **Permissions**: Explicitly allow-listed only read-only tools (`mcp__context7__resolve-library-id`, `mcp__context7__query-docs`) in `.claude/settings.json` instead of granting blanket server access.

## 2. Project Skill (`.claude/skills/code-review/SKILL.md`)
- **Choice**: `code-review`
- **Why**: Automatically triggers when asking for code or diff reviews, enforcing a consistent output structure (Summary, Critical Issues, Suggestions, Checklist) and ensuring secret/security checks are never skipped.

## 3. Custom Command (`.claude/commands/pr-ready.md`)
- **Choice**: `/pr-ready`
- **Why**: Standardizes pre-PR hygiene by running `git status`/`git diff --stat`, checking for accidental secrets or `.env` files, and drafting a clean PR summary and commit message.

## 4. Project-Scoped Hook (`.claude/settings.json`)
- **Choice**: `PreToolUse` hook on `Bash`
- **Why**: Acts as a deterministic safety guardrail that blocks destructive commands (`git push --force`, `rm -rf`) with exit code `2` before execution.

## 5. Headless Execution (`claude -p`)
- **Verification**: Executed `claude -p` with `--allowedTools "Bash(git status:*)" "Read" "Glob"` to verify non-interactive, least-privilege automation suitable for CI or scripted workflows.
