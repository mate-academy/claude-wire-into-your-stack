# Notes

## Which server did you connect, why is it useful here, and what did your permission rule allow?

I connected the official filesystem MCP server (`@modelcontextprotocol/server-filesystem`) at project scope, so it lives in the committed `.mcp.json`. It is restricted to the `./docs` folder, which means Claude can't read anything else in the repo through it.

It's useful here because `docs/api.md` is the written contract for the API: the endpoints, their status codes and the `{ "error": "message" }` response format. With the server connected, Claude can check routes and tests against that contract. I used it once on a real task: Claude read `docs/api.md` through the server and listed the five documented endpoints. It also noticed that the doc has no `DELETE /users/:id`.

I first considered a fetch server for pulling in Express docs. The official one is Python-only and needs `uvx`, which isn't installed here. The npm name `mcp-server-fetch` is only a security placeholder, so I chose the filesystem server instead. It runs with `npx`, which every Node developer on this project already has, and it needs no API key, so no secrets are in `.mcp.json`.

The permission rule in `.claude/settings.json` (`permissions.allow`) allows only three read-only tools:

- `mcp__filesystem__read_text_file`
- `mcp__filesystem__list_directory`
- `mcp__filesystem__search_files`

The server also offers write tools, such as writing, editing, moving and creating files. I left those out on purpose, so Claude has to ask before changing anything through the server.

## What repeated way of working did your skill capture, and how did you word the description so it fires?

The skill is `add-resource-route`, in `.claude/skills/add-resource-route/SKILL.md`. It captures what adding a new resource to this API always involves. The same five steps come up every time, and CLAUDE.md only states them as separate rules:
- Add data and helpers to `db/store.js`. Routes never hold state, and `reset()` restores the seed data.
- Write `routes/<name>.js` with validation, returning `400` on bad input, `404` on a missing record and `{ "error": "message" }` bodies.
- Mount the router in `server.js`.
- Write tests with `node:test` and `supertest`, covering `200`, `201`, `400` and `404`.
- Document the endpoints in `docs/api.md`.

The skill ends with running `npm test` and `npm run lint`.

The description names the situations that should trigger it: "adding a new REST resource or endpoint group to this Express API (a new route file, new CRUD routes, or a new /something path such as /posts)". It lists the files the work touches, so Claude can tell it is the right workflow. It also ends with what it is not for: "changing existing handler logic, fixing bugs, or non-API tasks". That last sentence stops it from firing on small edits.

I tested it in a throwaway copy of the branch with `claude -p`, looking for a Skill tool call. The unnamed prompt "Add a /posts resource with list and create endpoints (title and body required)" triggered the skill, and `npm test` (8 of 8) and lint passed on the result. Three unrelated prompts did not trigger it: editing an error message, explaining `db/store.js`, and running the linter.

## What command did you add, and what makes it worth a shortcut?

I added `/check-conventions` in `.claude/commands/check-conventions.md`. It reviews code against the six rules this project cares about: one route file per resource and mounted in `server.js`, all data access through `db/store.js`, input validated with `400`/`404`, errors shaped as `{ "error": "message" }`, tests in `tests/`, and endpoints documented in `docs/api.md`. It reports pass or fail with a `file:line` for each failure and ends with a one-line verdict.

It is worth a shortcut because I would otherwise retype or half-remember that checklist before every PR, and the answer depends on exactly which rules I list. The command makes the review the same every time and read-only. It takes an optional `$ARGUMENTS` scope, a file or folder, and defaults to the uncommitted diff. I ran `/check-conventions routes/bad.js` on a deliberately broken route (module-level state, plain-text error, no tests, not mounted), and it flagged every rule it broke.

## What hook did you set — does it react or prevent, and on which event?

I set a hook that **reacts**, on the **PostToolUse** event, with the matcher `Edit|Write`. After Claude edits or writes a file, `.claude/hooks/lint-on-edit.js` runs ESLint on that file. Non-JavaScript files are skipped. If ESLint reports a problem, the script exits with code 2 and sends the output back to Claude, so Claude fixes the file straight away. Otherwise it exits silently. The standard it holds is "nothing lint-breaking gets left behind", which the CI `npm run lint` step also enforces, so the problem is caught at edit time instead of after the push.

I chose a reaction because lint errors can only be found after the file exists. A PreToolUse guard would have to guess what the edit looks like. I triggered it on purpose by asking Claude to write `undefinedFn();` into `routes/scratch.js`. ESLint reported `'undefinedFn' is not defined` straight back to Claude. I also fed the script clean and broken files directly: exit code 0 and 2.

## What did you run headless, and what did you lock down?

I ran the test suite and the linter with nobody watching:

```
claude -p "Run the test suite and the linter. Report how many tests passed and failed and whether lint is clean. Do not modify any files." \
  --allowedTools "Bash(npm test),Bash(npm run lint),Read,Glob,Grep" --max-turns 8
```

It reported 5 passed, 0 failed, and lint clean.

The allowed set is only the two exact npm commands plus read-only file tools. There is no `Edit` or `Write` and no open-ended `Bash`. `--max-turns 8` caps the run, and the prompt itself says not to modify files. I checked that the lock holds: when I asked a headless run with the same kind of narrow allow-list to create a file with a shell redirect, it was refused and the file was never created. Read-only commands such as `git log` still run without a rule, because Claude Code treats them as safe by default.
