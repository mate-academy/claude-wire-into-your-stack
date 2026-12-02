Added mcp__fetch__fetch.  It is useful because it fetches web content.  The permissions are read only because fetch is only read-only.  

skill is /audit-routes.
The description is 
Audit Express routes against this project's conventions and report violations without changing any files.  It will be caught by matching prompt with description. 

Command is /explain-route and the argument is a route, so in this case $ARGUMENTS is GET /users.  Its useful this way you can see the routes that someone else may have added

/explain-route GET /users returns
/explain-route GET /users

GET /users

1. Handler and mounting

- server.js:6 calls express.json(), which isn't needed for a GET.
- server.js:9 mounts the users router at /users.
- The handler is router.get('/', ...) at routes/users.js:7-9. Mounted at /users, that makes the full path GET /users.

2. Calls into db/store.js

There is one call, store.listUsers() at routes/users.js:8. In db/store.js:17-19 it returns the in-memory users array itself, not a copy.

After a reset or restart, that array holds the two seed users, Ada Lovelace (id 1) and Alan Turing (id 2). Any users created since then are included too.

3. Request and responses

Request: no body, no params and no query string. There's no filtering or pagination.

┌────────┬────────┬──────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ Status │  When  │                                                 Body                                                 │
├────────┼────────┼──────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 200    │ always │ a JSON array of user objects, [{ "id": 1, "name": "Ada Lovelace", "email": "ada@example.com" }, ...] │
└────────┴────────┴──────────────────────────────────────────────────────────────────────────────────────────────────────┘

No 400 or 404. The route takes no input to validate, and an empty list is still a 200 with [].

Because listUsers() returns the internal array, anything that mutates the result would change the store. The route only serializes it, so that isn't a problem today.

4. Tests

tests/users.test.js:9-14, "GET /users returns the seeded list", checks for a 200, that the body is an array, and that it has length 2. It doesn't check the contents of the users, and it doesn't cover the empty-list case.


Headless command is claude -p "List every HTTP endpoint defined in routes/*.js (method + path), then say whether each appears in docs/api.md. Output a short markdown table. Do not modify any .js files." --allowedTools "Read","Grep","Glob" --max-turns 8 2>&1 | head -40; git status --short
Read, Grep and Glob were locked down

docs\api.md is created from headless command.  This is the contents.# API reference

Base URL: `http://localhost:3000`

All request and response bodies are JSON. Errors come back as `{ "error": "message" }`.

## Health

### GET /health
Returns the service status.

Response `200`:
```json
{ "status": "ok", "uptime": 12.34 }
```

## Users

A user looks like:
```json
{ "id": 1, "name": "Ada Lovelace", "email": "ada@example.com" }
```

### GET /users
Returns an array of all users.

### GET /users/:id
Returns a single user, or `404` if no user has that id.

### POST /users
Creates a user. Body requires `name` and `email`; returns `201` with the created user, or `400` if either field is missing.

### PUT /users/:id
Updates an existing user. Body may include `name`, `email`, or both. Returns the updated user, `400` if neither field is given, or `404` if the user does not exist.



Hook is a PostToolUse hook that runs lint after a file is edited. The matcher is `Edit|Write` and the command is `npm run lint 1>&2 || exit 2` (lint output goes to stderr, and a lint failure exits 2 so Claude sees it).
I created tests/tests.md with the single line Hello World. The file didn't exist, so this is a new file, not an edit. It's untracked and uncommitted. The lint hook ran after the write and reported nothing, which is expected because it only checks .js files.
