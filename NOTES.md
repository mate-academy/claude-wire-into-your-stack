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
