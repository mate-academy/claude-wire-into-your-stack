---
description: Stage current changes, commit with a Conventional Commits message, and push to the current branch's remote
---

Stage the relevant tracked/untracked changes (never `git add -A`/`.` blindly —
review `git status` first and exclude anything that looks like a secret or
isn't part of this change), then commit using Conventional Commits format
(`<type>(<scope>): <summary>`, imperative, lowercase, no trailing period) per
the user's global git conventions, then push to the current branch's
upstream. If there's no upstream yet, push with `-u origin <branch>`. If
there are no changes to commit, say so instead of creating an empty commit.
