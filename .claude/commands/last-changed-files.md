---
description: List the last 5 files changed in this project, from git history
allowed-tools: Bash(git log:*)
---

Run this command and show its output as a plain list of the five most recently changed files, most recent first:

!`git log --name-only --pretty=format: -n 200 | grep -v '^$' | grep -v '^\.\|/\.' | awk '!seen[$0]++' | head -n 5`

Show only the file paths. Do not list hidden files or files inside hidden folders (any path segment starting with a dot, such as `.claude/` or `.mcp.json`). Do not edit anything.
