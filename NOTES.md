# Notes

Setup: run `npm ci`, have [uv](https://docs.astral.sh/uv/) installed (the MCP server runs through `uvx`), and accept Claude Code's trust prompt. The project's permission rule is ignored until the folder is trusted.

## Server

I connected `fetch` (`mcp-server-fetch`) in `.mcp.json`. The project depends on Express, so Claude can read the current docs instead of relying on memory, and it needs no credentials. The permission rule allows one tool, `mcp__fetch__fetch`, not the whole server.

I used it to compare Express's error-handling guide with this API. That showed two things:

- The guide covers Express 5, which forwards rejected `async` handlers to the error handler. This repo uses Express 4, which does not. The skill now says so.
- Express's default error handler returns HTML. I confirmed that malformed JSON (400) and unknown URLs (404) return HTML here, not `{ "error": "message" }`. I left this unfixed because this project does not change the app's behaviour.

## Skill

`api-route` captures how an endpoint is written here: store helper, route, validation, tests, docs, and the status codes and error shape. The description names the trigger (adding or changing an endpoint), gives example requests, and lists what it is not for.

"Add a DELETE /users/:id endpoint." triggered it without naming it, and the result followed the conventions. "What does PUT /users/:id return when the user is missing?" did not trigger it. I ran both in throwaway clones, so that endpoint is not in this branch.

## Command

`/review-changes [base]` reviews the branch against the project's checklist, then runs lint and tests. The base defaults to `main`. It is worth a shortcut because the same check is needed before every pull request, and a saved prompt keeps the checklist the same for everyone. It reports only and is told not to edit files.

## Hook

A `PostToolUse` hook on `Edit|Write` runs ESLint with `--fix` on the edited file, in the same folders as `npm run lint`. It reacts rather than prevents: a lint error is cheap to correct, so it is enough to send it straight back to Claude (exit code 2). To test it, I had Claude write a file calling an undefined function, and the `no-undef` error came back immediately. It does not see files changed through shell commands; CI lint covers those.

## Headless run

I ran a check of the API docs against the code:

```
claude -p "Compare docs/api.md with server.js, routes/ and db/store.js. List every mismatch in endpoints, status codes or response bodies with file:line evidence, or say there are none. Do not suggest features." \
  --tools "Read,Grep,Glob" --allowedTools "Read,Grep,Glob" \
  --permission-mode dontAsk --strict-mcp-config
```

The task only needs to read, so it gets no shell, edit or network tools. `--allowedTools` pre-approves tools but does not remove the others, so `--tools` limits what exists, `dontAsk` denies anything not approved, and `--strict-mcp-config` loads no MCP servers. It found that the documented endpoints match the code, with one mismatch: the HTML error responses described above.
