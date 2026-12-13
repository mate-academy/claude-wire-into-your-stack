Prepare the current branch for a Pull Request:

1. Run `git status` and `git diff --stat` to inspect all modified and untracked files.
2. Verify that no secrets, API keys, or `.env` files are staged or untracked.
3. Summarize the changes clearly as bullet points suitable for a PR description.
4. Suggest a concise, imperative commit message and PR title.

If $ARGUMENTS is provided, focus the summary on: $ARGUMENTS
