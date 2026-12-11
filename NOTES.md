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

## Hook: auto-format after edits

### What hook did you set?
I added an **auto-format after edits** hook in the project's `.claude/settings.json`. That file is committed, so the hook applies to everyone working on the repo.

> **Auto-format after edits:** after Claude edits or writes a JavaScript file in this project, run `eslint --fix` on it, so the auto-fixable lint rules from `eslint.config.js` are applied straight away. It's silent and never blocks an edit.

```json
"hooks": {
  "PostToolUse": [
    {
      "matcher": "Write|Edit",
      "hooks": [
        {
          "type": "command",
          "command": "f=$(jq -r \".tool_input.file_path // .tool_response.filePath // empty\"); case \"$f\" in ... *.js|*.cjs|*.mjs) cd \"$CLAUDE_PROJECT_DIR\" && npx --no-install eslint --fix \"$f\" ;; esac >/dev/null 2>&1 || true",
          "timeout": 30,
          "statusMessage": "Auto-formatting edited file with ESLint --fix"
        }
      ]
    }
  ]
}
```

How it works:
1. It reads the edited file's path from the JSON that Claude Code sends to the hook on stdin.
2. It only acts on `.js`, `.cjs` and `.mjs` files inside the project and skips `node_modules/`. Markdown, JSON and other files are left alone.
3. It runs the project's own ESLint (`npx --no-install eslint --fix`) on that one file. It doesn't download anything, and if `npm install` hasn't been run it quietly does nothing.

Hooks have no `description` field. An unknown key could make Claude Code ignore the whole settings file, so the description lives in `statusMessage`, which is shown while the hook runs.

### Does it react or prevent?
**It reacts.** The hook runs *after* the edit has already happened and fixes up the result. It never stops or rejects an edit:
- It ends with `|| true`, so it always exits `0`. If ESLint finds problems it can't auto-fix, the edit still stands.
- Its output is thrown away (`>/dev/null 2>&1`), so it's silent when it works. Claude Code tells Claude the file was changed by the hook, so later edits work from the fixed version.
- A **preventing** hook would be a `PreToolUse` hook. It runs *before* the tool and can deny the call, e.g. to block writes to `.env` or block `rm -rf`. That's not what's needed here: formatting can only be applied to content that already exists.

### On which event?
**`PostToolUse`**, with matcher **`Write|Edit`**:
- `PostToolUse` fires after a tool call **succeeds**, so the hook always sees the final file on disk.
- `Write|Edit` limits it to Claude's file-changing tools: `Write` creates or overwrites a file, `Edit` changes part of one. Reads, searches, Bash commands and MCP calls don't trigger it.

### How I checked it
- **Direct test:** I sent the hook the same JSON Claude Code sends it for a test file containing `if (!!x)`, and ESLint rewrote it to `if (x)`.
- **Real edit:** I used the `Edit` tool to add `if (!!req)` to `routes/health.js`. The hook fired and fixed it to `if (req)`, and I then reverted the file.
- **Settings file:** `jq -e` confirmed `.claude/settings.json` is still valid JSON with the hook in the right place.

### Limitations
- ESLint 9's recommended rules no longer include style rules such as semicolons, quotes or indentation. So `--fix` applies fixes like removing a double negation (`!!x` → `x`) rather than reflowing layout. For full formatting, Prettier could be added later and run from the same hook.
- It needs `npm install` to have been run; without it the hook does nothing.
- To review or turn it off: `/hooks`.

## Headless run: error-response audit

### What did you run headless?
I ran Claude Code in **headless (print) mode** with `claude -p`. It ran the whole task without the interactive UI and printed the answer to stdout:

```bash
claude -p "Using the error-response skill's rules, list every error response in routes/ and server.js. \
Return only a JSON array of objects: {endpoint, status, body, file, line, follows_convention, note}. No prose." \
  --permission-mode dontAsk \
  --allowedTools "Read" "Grep" "Glob" "Skill(error-response)" \
  --output-format json \
  --max-turns 10 \
  | jq -r '.result'
```

- **The task:** a read-only **audit of error responses**. Claude checks every `res.status(...)` error in `routes/` and `server.js` against the rules in the `error-response` skill, which are the same rules written up above.
- **Machine-readable output:** the prompt asks for **a JSON array only, no prose**. Each object has a fixed set of fields: `endpoint`, `status`, `body`, `file`, `line`, `follows_convention` (true/false) and `note`. That makes the result easy to pipe into `jq`, a script or a CI check, rather than something only a person can read.
- **Using the project's own setup:** the run loads the committed skill, so the audit uses the same conventions as interactive sessions. Nothing about the rules is repeated in the prompt.
- **`--output-format json` + `jq -r '.result'`:** with JSON output, Claude Code wraps its answer in an envelope that also holds metadata such as the session id, cost, number of turns and whether it ended in an error. `jq -r '.result'` pulls out only Claude's final answer, which is the JSON array.

### What did you lock down?
A headless run has no one watching to approve tool calls, so the limits have to be set before it starts:

| Flag | What it locks down |
| --- | --- |
| `--permission-mode dontAsk` | **Never prompt.** A tool call that isn't pre-approved is **denied automatically** instead of waiting for an answer that will never come. The run can't hang, and it can't do anything it wasn't allowed to do in advance. |
| `--allowedTools "Read" "Grep" "Glob"` | **Read-only access.** Claude can read and search files but has no `Edit`, `Write` or `Bash`, so it can't change files, run commands, install packages or commit. |
| `"Skill(error-response)"` | **One skill only.** Exactly this project skill may be loaded, not every skill that is available. |
| `--max-turns 10` | **Bounded run.** Caps the number of agent turns, which limits time and cost and stops a runaway loop. The audit only touches a few files, so 10 turns is enough. |
| Prompt: "Return only a JSON array… No prose." | **Output contract.** Pins the format so whatever reads the output gets the same structure every time. |

Together these make the run **safe to run unattended**, for example in CI or a pre-commit script. In the worst case it reads files in the repo and prints a wrong report. It can't change anything.

What the flags *don't* lock down:
- **Project settings still apply.** `--allowedTools` is added to the rules in `.claude/settings.json`, not used in place of them. That file pre-approves `mcp__fetch__fetch`, so the headless run could still fetch URLs (read-only, but a way out to the network). To close it, add `--disallowedTools "mcp__fetch__fetch"`: deny rules beat allow rules.
- **The output isn't checked.** The JSON format is only requested in the prompt, not enforced. If the model wraps the array in a code fence or adds a sentence, `.result` won't parse. A CI step should check it first, e.g. `... | jq -r '.result' | jq -e 'type == "array"'`, and should also check the envelope's `is_error` field.
- **Hooks don't come into play.** The auto-format `PostToolUse` hook only fires on `Write|Edit`, and neither tool is allowed here, so it never runs.
