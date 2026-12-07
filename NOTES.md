# Notes

Setup on a fresh checkout: run `npm install` (the hook needs ESLint) and have `uv` installed (the server starts with `uvx`). Accept the workspace trust prompt, or the permission rule is ignored.

## Server
I connected the `fetch` server at project scope (`.mcp.json`), so Claude can look up API documentation while working on this project. It needs no key. The permission rule allows only `mcp__fetch__fetch`. I used it to check how Express 4 handles errors; the first page it returned was for Express 5, so the version is worth checking.

## Skill
`api-route` records how a route is written here: where the code goes, how input is validated, which responses and tests are expected, and updating `docs/api.md`. The description names the trigger (adding or changing an HTTP route or endpoint) and what it is not for (explaining code, tooling and config). It fired when I asked "Add a DELETE endpoint for users" without naming it.

## Command
`/review-route <resource>` checks a resource's routes, store helpers, tests and docs against the project's rules, and changes nothing. It is worth a shortcut because I would run it after any route change. It reads the skill file instead of repeating the rules, so there is one list to maintain. On `users` it found loose input checks in `POST` and `PUT`.

## Hook
A `PostToolUse` hook on `Edit|Write` runs ESLint on the JavaScript file Claude has just edited. It reacts rather than prevents: the edit has happened, and any problem is sent back to Claude to fix. Warnings count too, because unused variables are only warnings in this project. I triggered it with a throwaway file containing an unused variable.

## Headless run
```bash
claude -p "/review-route users" --allowedTools "Read,Grep,Glob"
```
A review only needs to read, so I pre-approved only reading and searching. When the run tried a command that needed approval, it did not run, and the review carried on by reading the code. `--allowedTools` pre-approves tools; it does not block tools that other settings already allow.
