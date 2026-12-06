---
description: Summarize changes on the current branch compared to a base branch
argument-hint: [base-branch]
---

Compare the current branch with `$ARGUMENTS` (use `main` if empty).

1. Run `git diff $ARGUMENTS...HEAD --stat` and `git diff $ARGUMENTS...HEAD`.
2. Write a short summary in this format:
   - **What changed**: 3–5 bullets
   - **Files touched**: grouped by folder
   - **Risks**: anything that could break existing behavior
   - **Ready for PR?** yes/no and why