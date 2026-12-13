Prepare the current branch for a Pull Request:

1. Run `git status` and `git diff --stat` to list all modified, staged, and untracked files.
2. Inspect the actual contents for secrets, API keys, tokens, or `.env` data by running `git diff --cached` (staged diff), `git diff` (unstaged diff), and reading the contents of any untracked files listed by `git ls-files --others --exclude-standard`.
3. Summarize the changes clearly as bullet points suitable for a PR description.
4. Suggest a concise, imperative commit message and PR title.

If $ARGUMENTS is provided, focus the summary on: $ARGUMENTS
