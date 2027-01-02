# Notes

## Server
Context7 (HTTP, no key), for current Express, ESLint and supertest docs. I allowed only its two read-only tools, `resolve-library-id` and `query-docs`. I used it to check how Express 4 handles malformed JSON: this API returns an HTML error instead of `{ "error": ... }`.

## Skill
The skill captures how an endpoint is written here, including tests and docs. The description names adding, changing or removing endpoints and the files involved, and excludes questions, tooling and configuration.

## Command
`/review-route <resource>` checks one route file against the project's conventions without editing. It saves retyping the checklist for every route change.

## Hook
A `PostToolUse` hook on `Edit|Write` that runs ESLint on the edited file. It reacts rather than prevents: errors go back to Claude to fix. Needs `npm install` first.

## Headless
I ran `claude -p "/review-route users" --allowedTools "Read,Grep,Glob" --permission-mode default`. Only reading and searching were pre-approved, so editing and `npm test` were not available.

## Verification

### In my working copy
- **Skill:** in a fresh session I asked `add an endpoint to delete a user` without naming the skill, and `api-route` fired. I discarded the test changes afterwards.
- **Command:** I ran `/review-route users`. It edited nothing and reported weak validation in `POST` and `PUT`, HTML instead of JSON errors, and missing tests.
- **Hook:** I had Claude create `routes/hook-demo.js` containing `missingThing();`. The hook fired after the write with `'missingThing' is not defined (no-undef)`. I then deleted the file.
- **Headless:** the command above exited `0` and left `git status` clean. The review said `npm test` and a request probe needed approval, so neither ran.

### On a fresh checkout
I cloned the pushed `wire-claude` branch into an empty temporary folder and ran `npm install`. Tests passed (5 of 5) and lint was clean. The Claude checks were headless (`claude -p`):
- **Skill:** the same delete-user request, without naming the skill, loaded `api-route`. Editing was not allowed in this run.
- **Command:** `/review-route health` ran and reported problems.
- **Hook:** it fired after a `Write` of the same demo file and reported the same `no-undef` error (seen with `--output-format stream-json --verbose --include-hook-events`).
- **Server:** `claude mcp list` showed `context7` as pending approval. I did not run a lookup from the clone.

The clone was not a trusted folder, so Claude ignored the two `permissions.allow` rules there; the hook still ran. Accepting the trust dialog and approving `context7` are needed on a new clone.

### A request that should not load the skill
I ran `what does GET /users return?` headless in my working copy. `api-route` was available but did not load; Claude read the files and answered.

Not tested: the hook after an `Edit` (only `Write`).
