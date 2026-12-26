# Notes

## 1. MCP server

I connected `docs`, the official filesystem server, started with `--read-only` and pointed at the `docs/` folder. It gives Claude the API reference without giving it the rest of the disk, it needs no account or key, and the version is pinned so every checkout runs the same server.

The permission rule allows five read tools by name: `list_allowed_directories`, `list_directory`, `directory_tree`, `read_text_file` and `search_files`. Anything else the server offers still asks first. My first version allowed only three, and Claude was refused twice on a normal read, so I added the two it needed instead of allowing the whole server.

I used it to compare `docs/api.md` with the `PUT /users/:id` handler. They match. One detail is not written down: the 400 check runs before the 404 check.

## 2. Skill

`api-endpoint` holds how this repo adds or changes an endpoint: order of checks in the route, data only through `db/store.js`, a test for each status, and `docs/api.md` updated in the same change.

The description starts with what the skill covers, then lists the words people use ("route", "endpoint", "resource", "/users") and the cases that count, and ends with what it is not for. That last part matters as much as the first.

- "Clients need to be able to delete a user. Add that to the API." loaded it as the first step. I never said "skill" or "endpoint". The result had the route, the store helper, two tests and the docs, and all 7 tests passed.
- "Explain in three sentences how the in-memory store works." did not load it.

## 3. Command

`/check-endpoint <METHOD> <path>` checks one endpoint against six rules of this repo and answers with a pass/fail table and the smallest fix for each failure. It only has `Read`, `Grep` and `Glob`, so it can never change what it is checking.

It earned a shortcut because it is the same check after every endpoint change and only the endpoint differs, which is what `$ARGUMENTS` is for. It is a command and not a skill because I want to decide when it runs.

I ran `/check-endpoint PUT /users/:id`. It passed three checks and failed three. The clearest one: no test covers the 400. I left the API code alone because this task is about the setup.

## 4. Hook

It reacts. It runs on `PostToolUse` for `Edit|Write`, after the file is saved, and lints that one file with the same ESLint rules as CI. If there are errors it exits with code 2, so Claude reads them and has to deal with them before it goes on. It does not block the edit, because lint needs the finished file to have something to check. It covers the same files as `npm run lint` and stays quiet for the rest.

I triggered it by asking Claude to call an undefined `getUptime()` in `routes/health.js`. The hook returned `'getUptime' is not defined`, and Claude stopped and reported it.

Two things I learned while testing:

- My first version used `$CLAUDE_PROJECT_DIR`. It worked when I ran the script by hand and failed inside Claude on Windows, where hooks run in PowerShell and that variable is empty. `${CLAUDE_PROJECT_DIR}` fixed it there.
- Project hooks and allow rules only apply after you accept the trust prompt for the folder. On a fresh checkout, run `npm ci`, open `claude`, accept the prompt and approve the `docs` server.

## 5. Headless run

I ran a check that the API reference still matches the code:

```bash
claude -p "Compare docs/api.md with the routes in server.js and routes/. List every mismatch: an endpoint, status code or error message that is in one and not the other. One line each with file:line. If they match, say so. Do not suggest other improvements." \
  --model haiku --setting-sources project --strict-mcp-config \
  --tools "Read,Grep,Glob" --allowedTools "Read,Grep,Glob"
```

I limited it to reading. Nobody is there to approve anything, so it gets no Bash, no Edit, no Write and no MCP servers. The worst it can do is give a wrong answer, never change a file. It reported that every endpoint and status code matches, and `git status` showed no changes to the repo's files afterwards.
