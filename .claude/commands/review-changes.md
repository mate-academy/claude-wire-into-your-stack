---
description: Review current Git changes against the course API checklist without editing files.
argument-hint: [optional review focus]
---

Review current changes in this repository. Optional focus: $ARGUMENTS

Read CLAUDE.md. Inspect git status --short, git diff, and git diff --cached.
Run those three Git commands separately. Use Read, Glob and Grep for other inspection; do not add unrelated shell commands.
Read relevant untracked files as needed, excluding secrets, dependencies and generated outputs.
If no changes exist, say so instead of inventing findings.

For application changes, check router mounting, store-only data access, validation,
400/404 JSON errors, and matching tests. For Claude configuration, check portable
paths, narrowly scoped permissions, valid configuration and absence of credentials.
Distinguish observed issues from suggestions. Do not edit, stage, commit or push.

Return: summary, prioritized findings with file references, and verification still needed.
