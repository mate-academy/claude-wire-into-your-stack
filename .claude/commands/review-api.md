# Review API

Review the Express API implementation in this repository for consistency, correctness, and completeness.

## Review process

1. Inspect the current Git status and the relevant Git diffs to identify the complete change set:
   - Run `git status` to see staged, unstaged, and untracked files.
   - Run `git diff --staged` for staged changes and `git diff` for unstaged changes.
   - Run `git diff <base>...HEAD` (and `git log <base>..HEAD --oneline`) for branch changes compared with the appropriate base branch, normally `main`. If the base branch is unclear, say which one you chose and why.
2. Inspect the dependency manifests and lockfiles, including `package.json` and `package-lock.json` when present. Use the diffs from step 1 to identify unnecessary dependency additions, removals, or version changes.
3. Inspect CLAUDE.md and the relevant existing route files.
4. Inspect the related data-store functions in db/store.js.
5. Inspect the relevant tests and docs/api.md.
6. Compare the implementation against the conventions used by the existing users API.
7. Check that:
   - CommonJS and express.Router() are used consistently.
   - Routes are mounted correctly in server.js.
   - Data access stays in db/store.js.
   - Input validation and HTTP status codes are appropriate.
   - Error responses use the existing JSON format.
   - Tests cover successful behavior and relevant error cases.
   - API documentation matches the implemented endpoints.
   - No unrelated files or unnecessary dependencies have been changed.

## Output

Organize the review into:

1. Findings: list issues by severity (Critical, High, Medium, Low).
2. Missing tests: identify important scenarios that are not covered.
3. Documentation gaps: identify missing or outdated API documentation.
4. Recommended fixes: provide specific file names and suggested changes.

If no issues are found, say so clearly.

## Safety rules

- This command is read-only.
- Do not edit, create, delete, stage, or commit files.
- Do not automatically fix issues.
- Do not claim tests pass unless you actually ran them.
- Ask for permission before running commands that could modify files.
