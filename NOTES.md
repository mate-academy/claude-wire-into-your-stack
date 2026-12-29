# Notes

## Try it on a fresh clone

You need Node and [uv](https://docs.astral.sh/uv/) (the MCP server runs through `uvx`). Run `npm ci`, open `claude` in the folder, then accept the trust prompt and the `fetch` server. The permission rule is ignored until the folder is trusted.

| Piece | Try | Expect |
|---|---|---|
| Server | "Fetch the Express error handling guide and summarise it" | `mcp__fetch__fetch` runs |
| Skill | "Add a DELETE /users/:id endpoint" | `api-route` loads without being named |
| Command | `/review-changes` | A checklist table, then lint and test results |
| Hook | "Create db/scratch.js containing only `missingThing();`" | ESLint's `no-undef` error goes back to Claude |

## Which server did you connect, why is it useful here, and what did your permission rule allow?

I connected `fetch` at project scope in `.mcp.json`. It lets Claude read the current Express docs while working on this API, and it needs no credentials. The rule in `.claude/settings.json` allows only `mcp__fetch__fetch`, not the whole server.

I used it to compare Express's error-handling guide with this repo. The guide covers Express 5, which handles rejected `async` handlers automatically; this repo uses Express 4, which does not, so the skill now warns about it.

## What repeated way of working did your skill capture, and how did you word the description so it fires?

`api-route` captures how an endpoint is written here: store helper, route, validation, tests and docs, plus the status codes and the `{ "error": "message" }` shape. The description says when to use it (adding or changing an endpoint), gives example requests, and lists what it is not for.

It fired on "Add a DELETE /users/:id endpoint." and stayed quiet on "What does PUT /users/:id return when the user is missing?". I tested in throwaway clones, so that endpoint is not in this branch.

## What command did you add, and what makes it worth a shortcut?

`/review-changes [base]` reviews the branch against the project's checklist, then runs lint and tests. The optional base goes in through `$ARGUMENTS` and defaults to `main`. The same check is needed before every pull request, and saving it means everyone uses the same checklist.

## What hook did you set, does it react or prevent, and on which event?

It reacts, on `PostToolUse`, with the matcher `Edit|Write`. It runs ESLint with `--fix` on the file Claude just edited and sends any remaining error back to Claude. I chose to react because a lint error is cheap to fix, so blocking the edit is not needed. When Claude wrote a file calling an undefined function, the hook reported it immediately.

## What did you run headless, and what did you lock down?

I checked the API docs against the code:

```
claude -p "Compare docs/api.md with server.js, routes/ and db/store.js. List every mismatch in endpoints, status codes or response bodies with file:line evidence, or say there are none. Do not suggest features." \
  --tools "Read,Grep,Glob" --allowedTools "Read,Grep,Glob" \
  --permission-mode dontAsk --strict-mcp-config
```

The task only reads, so it gets three read tools and no shell, edit or network access. `--allowedTools` approves tools without removing the rest, so `--tools` limits which built-in tools exist, `dontAsk` denies anything not approved, and `--strict-mcp-config` loads no MCP servers.

The endpoints matched the docs, with one mismatch: malformed JSON and unknown URLs return Express's default HTML error, not the documented JSON. I left it unfixed because this project does not change what the app does.
