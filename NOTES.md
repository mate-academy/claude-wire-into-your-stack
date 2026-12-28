# Notes: wiring Claude into the project

## Server

I connected **Context7** (`.mcp.json`, project scope), which looks up current library documentation. This project uses Express 4, and Express 5 behaves differently in places, so version-specific docs help avoid wrong advice. It is a remote server that needs no key or install.

The permission rule allows only its two read-only tools, `resolve-library-id` and `query-docs`, by name. If the server adds other tools later, Claude still has to ask before using them. Lookups are sent to an outside service, so they should not contain private data.

I used it to check how Express 4 handles a rejected promise in an async handler. It does not pass the error to `next`, while Express 5 does. The current routes are synchronous, so they are not affected.

## Skill

`api-endpoint` captures how an endpoint is added here: store helper, route, tests and `docs/api.md`, with the project's status codes and error shape.

The description names the actions (add, extend, modify), the nouns (route, endpoint, resource) and an example that describes only the behaviour. It also says when not to use it. "Let API clients delete a user." triggered it without naming the skill, and a question about an existing route did not.

## Command

`/review-api [base branch]` reviews the branch against the project's checklist and runs lint and tests. It is worth a shortcut because the same review is needed before every pull request. It takes the base branch through `$ARGUMENTS` and uses `main` if none is given.

On the first run Claude chained shell commands together, which the command's narrow `allowed-tools` refused. I changed the prompt to ask for one command per call.

## Hook

The hook **reacts**: it runs on `PostToolUse`, matches `Edit|Write`, and runs ESLint on the edited file if `npm run lint` covers it. On an error it exits with code 2, which sends the problem back to Claude to fix. I chose reacting because a lint error is easy to correct after the edit.

I tested it by having Claude write a file that used an undefined variable, and the hook reported it. It does not see files changed through shell commands, so CI remains the final check.

## Headless run

```
claude -p --permission-mode dontAsk --allowedTools "Read,Grep,Glob" -- "Compare docs/api.md with the routes in routes/ and server.js. List every mismatch in paths, required fields or status codes with file:line, or say there are none. Do not change any files."
```

The task only needs to read, so I allowed only reading and searching. `--allowedTools` approves tools in advance but does not block the rest, so `dontAsk` refuses anything that would normally prompt. Claude tried one shell command, which was refused, and it finished with the allowed tools.

It found no mismatches in paths, required fields or status codes. It did notice that malformed JSON and unknown paths return Express's HTML error page instead of the JSON error shape. I left that alone because this project does not change the app.

## On a fresh checkout

Run `npm ci`, then open Claude Code in the folder, trust it, and approve the `context7` server if asked. Claude Code ignores the project's permission rules until the folder is trusted.
