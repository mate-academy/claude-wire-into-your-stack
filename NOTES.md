# Notes

## MCP server: `fetch`

### Which server did you connect?
I connected the reference **fetch** MCP server (`mcp-server-fetch`). It runs locally as a stdio process through `uvx mcp-server-fetch`.
It is registered at **project scope** in `.mcp.json` at the repo root, so it is committed with the repo. Everyone who opens this project in Claude Code gets the same server after they approve it once.

### Why is it useful here?
This is an Express API built with Node's built-in test runner and ESLint. The fetch server lets Claude pull **current API reference pages** into the session on demand. It downloads a URL and converts the HTML to Markdown, so Claude doesn't have to rely on memory. Examples:
- Express docs (`express.Router`, `req`/`res`, middleware) when adding or changing files in `routes/`
- Node.js `node:test` and `assert` docs when writing tests in `tests/`
- ESLint rule docs when `npm run lint` flags something
- HTTP status code references (e.g. `400` vs `404`) to back the error-handling conventions in `CLAUDE.md`

### What did your permission rule allow?
`.claude/settings.json` contains:

```json
{ "permissions": { "allow": ["mcp__fetch__fetch"] } }
```

- It pre-approves exactly one tool: `fetch` on the `fetch` server (`mcp__<server>__<tool>`). Claude can retrieve web pages without asking for permission each time.
- It is **read-only** in effect: the tool only retrieves a URL and returns its content. It doesn't edit files, run commands or change anything in the project. Other tools still prompt as usual.
- Because it lives in the committed `.claude/settings.json`, the rule applies to the whole team. Personal overrides go in `.claude/settings.local.json`, which is gitignored.
- Caveats: the rule doesn't limit which URLs can be fetched, and that includes localhost and internal network addresses. Fetched page content is untrusted input, not instructions.

## Project skill: `error-response`

### What repeated way of working did your skill capture?
The skill lives in `.claude/skills/error-response/SKILL.md`. It writes down the rules for error responses that every route in this API already follows, so Claude follows them too when it adds or changes a route. Before this, the rules were spread across `CLAUDE.md`, `docs/api.md` and the existing code in `routes/users.js`. The skill collects them in one place:

- **One shape:** every error is `return res.status(<code>).json({ error: '<message>' })`. There are no other keys and no plain-text or HTML bodies, and the handler always uses `return` so it stops there.
- **Status codes:** check the input first and return `400` before calling `db/store.js`. Return `404` when the store gives back `undefined`. The store never sends responses itself.
- **Message wording,** matching the existing messages:
  - `'User not found'` for a missing record
  - `'name and email are required'` when every field is needed
  - `'name or email is required'` when at least one is needed
  - lowercase start unless the message begins with a resource name, no trailing period, and no stack traces or internal details
- **Tests:** every error path gets a `node:test` + `supertest` test that checks both the status code and the body. Today's tests only check status codes.
- **Checklist:** a short list to go through, ending with `npm test` and `npm run lint`.

I didn't invent new rules. The skill only writes down what the code already does, so new routes stay consistent with `routes/users.js`. Reviewing the project against these rules also showed where it doesn't follow them yet:
- unknown routes and malformed JSON get Express's default HTML error pages
- non-numeric ids return `404` instead of `400`
- `POST` and `PUT` bodies have no type checks

### How did you word the description so it fires?
Claude decides whether to load a skill mostly from its `description`, so the description is written to match the words that come up in real requests:

> Formats error responses in this Express API in the project's standard shape — `res.status(<code>).json({ error: '<message>' })` — with the right status code (400 for bad input, 404 for a missing record) and consistent message wording. Use when adding or changing a route in routes/, adding input validation, handling a record that doesn't exist, reviewing or fixing an inconsistent error response, or writing tests that check error status codes and bodies.

- **What it does comes first:** the description opens with a verb and an object, "Formats error responses", so it's immediately clear what the skill is for.
- **Words that match how people ask:** it names the actual code pattern, `res.status(...).json({ error })`, plus the status codes `400` and `404` and the phrases "bad input" and "missing record". Those are the words that show up in requests and in the code.
- **"Use when…" lists real situations:** adding or changing a route in `routes/`, adding validation, handling a record that doesn't exist, fixing inconsistent errors, and writing tests for error paths. Many tasks touch errors without saying "error response", so the description lists those everyday tasks as well.
- **Narrow scope:** "in this Express API" and `routes/` tie the skill to this project. That keeps it from firing for unrelated error-handling questions.
- **Details stay in the body:** wording rules, examples and the checklist are in the body of `SKILL.md`. That body is only loaded when the skill fires, so the description can stay short.

## Custom command: `/summarize-changes`

### What command did you add?
I added `/summarize-changes`, defined in `.claude/commands/summarize-changes.md`. It summarizes what changed on the current branch compared with `main`, or with any ref you pass, e.g. `/summarize-changes HEAD~3`. The summary covers both commits on the branch and uncommitted or untracked work.

Description:

> Summarize what changed on the current branch, committed and uncommitted, compared with main (or a ref you pass), grouped by area of this Express API, with notable risks and follow-ups.

The report always has the same four parts:
1. **Overview:** what the changes do and why, in 1–3 sentences.
2. **Changes by area,** using this project's layout:
   - routes (`routes/`, `server.js`)
   - data layer (`db/store.js`)
   - tests
   - docs
   - Claude Code setup (`.claude/`, `.mcp.json`)
   - tooling and CI
3. **Commits:** the commit list, with uncommitted work shown separately.
4. **Worth checking:**
   - response-shape changes
   - errors that don't use the `{ "error": "message" }` shape
   - route code that keeps its own data instead of going through `db/store.js`
   - new behaviour with no test
   - permission or MCP changes
   - secrets or local-only files about to be committed

It is **read-only**: `allowed-tools` only lets it run `git status`, `diff`, `log`, `merge-base`, `rev-parse` and `branch`. Its instructions also tell it not to edit, stage, commit or push anything.

### What makes it worth a shortcut?
- **I ask for it often:** "what changed?" comes up before every commit, before every PR, when I come back to a branch, and when I write `NOTES.md`. That makes it worth turning into one short command instead of retyping the same request each time.
- **The steps are always the same:** each time it means finding the merge base, reading the log, then reading both the committed and the uncommitted diffs. The command spells those steps out, so I don't forget the uncommitted part or compare against the wrong base.
- **The output is always the same shape:** a fixed four-part report, grouped by this project's folders, is easier to scan and reuse than a different free-form answer each time. It also goes straight into commit messages, PR descriptions and these notes.
- **It checks the project's own conventions:** "Worth checking" looks for this repo's rules from `CLAUDE.md` and the `error-response` skill, which a generic summary wouldn't look for:
  - the error shape
  - all data going through `db/store.js`
  - `400`/`404` usage
  - tests for new behaviour
- **Safe to run anytime:** the `git` commands it is allowed to run don't ask for permission, and none of them can change the repo. That makes it fast and safe to run before any commit.
- **Shared with the team:** it lives in `.claude/commands/` and is committed, so everyone on the project gets the same shortcut and the same report format.
