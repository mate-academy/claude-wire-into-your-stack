---
description: Review one endpoint against the project's route rules and docs/api.md (read-only)
argument-hint: METHOD /path, e.g. "PUT /users/:id"
allowed-tools: Read, Grep, Glob
---

Review the endpoint **$ARGUMENTS** in this Express API. This is a read-only review: do not create, edit or delete any file, and do not run commands.

If no endpoint was given, reply only with: `Usage: /review-route METHOD /path (e.g. /review-route PUT /users/:id)` and stop.

## Find the code

1. Read `CLAUDE.md` and `.claude/skills/write-route/SKILL.md`. They hold the rules.
2. Read `server.js` to see which router is mounted at the endpoint's base path, then read that file in `routes/`. Find the handler for this method and path. Paths inside a router are relative to its mount point (`/users/:id` is `router.<method>('/:id', ...)` in `routes/users.js`).
3. Read `db/store.js` for every store helper the handler calls.
4. Read `docs/api.md`.

If the endpoint does not exist, say so in one line and stop.

## Check

- **Data access:** the handler reads and writes only through `db/store.js` helpers. No arrays, counters or caches in the route file, and no reaching into the store's data directly.
- **Bad id → 400:** any `:id` param is checked as a positive integer (`Number.isInteger(id) && id >= 1`) before the store is used. `Number(req.params.id)` alone is not enough.
- **Bad input → 400:** required body fields are present and non-empty. On updates, fields that are sent but empty, `null` or the wrong type are rejected. The rules match those for create.
- **Missing record → 404:** if the store returns nothing for the id, the handler responds `404`.
- **Order:** id check, then body check, then the store call and the 404.
- **Success codes:** `200` with the record for reads and updates, `201` for creates, `204` with no body for deletes.
- **Error shape:** every error response is `res.status(...).json({ error: 'message' })` with a short, specific message, and is `return`ed so the handler stops.
- **Docs:** `docs/api.md` has an entry for this endpoint whose method, path, request body and status codes match what the code actually does.

## Report

Reply with only a short list of problems, most serious first, one line each:

`- [file:line] what is wrong → what it should be`

No praise, no summary of what passed, no code fixes. If there are no problems, reply with only: `No problems found for $ARGUMENTS.`
