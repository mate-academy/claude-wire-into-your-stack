---
description: Run lint and tests, commit if both pass, then ask before pushing
argument-hint: "[what to commit]"
disable-model-invocation: true
---

Commit this work, then ask whether to push it: $ARGUMENTS

If nothing is named above, use the current changes. Work in order and stop at the first failure.

1. **Look.** Run `git status --short`, `git diff HEAD` and `git rev-parse --abbrev-ref HEAD`. Read untracked files too, except any that may hold secrets. If there is nothing to commit, say so and stop. Choose only files that belong to this work; ask if it is unclear. Never stage `.env`, `.env.*`, `.claude/settings.local.json` or `node_modules/`. If a file contains a key, token or password, stop and name the file without printing the value.
2. **Branch.** On `main`, create a branch with `git checkout -b <short-kebab-name>`. Never commit to or push `main`.
3. **Check.** If `node_modules/` is missing, run `npm ci`. Then run `npm run lint` and `npm test` as separate commands; both must exit 0. If either fails, show the output and stop. Do not change code, skip tests or use `--no-verify` to get past it.
4. **Commit.** Stage the chosen files by name, never `git add .` or `git add -A`. Check `git diff --cached --stat`. Use one short imperative English subject line. If files changed after step 3, repeat step 3 first.
5. **Ask, then push.** Never push on your own. Show the branch, commit hash and committed files, ask the user whether to push, and wait for the answer. Running this command is not that answer. Only after a clear yes, run `git push -u origin <branch>`. On no, or if nobody can answer (a headless run), leave the commit local. Never force-push. If the push is rejected, say why and stop.
6. **Report** the lint and test results, branch, commit hash, committed files and whether it was pushed.
