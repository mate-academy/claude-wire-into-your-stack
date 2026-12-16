---
name: write-route
description: How to add or change an endpoint or route in this Express API (routes/*.js, mounted in server.js). Use when asked to add, change, fix or extend an API endpoint, route or HTTP method, e.g. "add DELETE /users/:id", "add a /products resource", "make PUT /users validate email". Not for docs-only, test-only, tooling, config or db/store.js-only changes that add or change no route.
---

# Writing a route in this API

Follow these rules for every new or changed endpoint. They come from the project's CLAUDE.md.

## 1. Where the code goes

- One file per resource in `routes/` (e.g. `routes/users.js`). Each file exports an `express.Router()`.
- A new resource gets a new file, mounted in `server.js` under its base path:
  ```js
  const productsRouter = require('./routes/products');
  app.use('/products', productsRouter);
  ```
- A new method on an existing resource goes in that resource's file.
- Paths inside the router are relative to the mount point (`'/'`, `'/:id'`), not `'/users/:id'`.

## 2. Data only through `db/store.js`

- Routes never keep state: no arrays, counters or caches in a route file.
- Read and write only by calling `store` helpers. If the helper you need doesn't exist, add it to `db/store.js` and export it. Don't reach into the store's data from the route.
- Make `reset()` in the store restore any new data too, so tests start clean.

## 3. Validate input in the route, before touching the store

Check in this order and return as soon as something fails:

1. **The id (any `:id` param) gets a `400`.** It must be a positive integer. `Number(req.params.id)` alone is not enough: `"abc"` gives `NaN` and `"1.5"` gives `1.5`.
   ```js
   const id = Number(req.params.id);
   if (!Number.isInteger(id) || id < 1) {
     return res.status(400).json({ error: 'id must be a positive integer' });
   }
   ```
2. **The body gets a `400`.** Check that required fields are present and non-empty. On updates, reject fields that are sent but empty or the wrong type (e.g. `{"name": ""}` or `{"name": null}`), not just missing ones. Keep the rules the same for create and update.
3. **A missing record gets a `404`.** If the store returns nothing for the id, respond `404`.

Success codes: `200` with the record for reads and updates, `201` with the created record for creates, and `204` with no body for deletes.

## 4. Error shape

Every error response is JSON in exactly this shape:

```json
{ "error": "message" }
```

Make the message short and specific (`'User not found'`, `'name and email are required'`). Always `return` the response so the handler stops there.

## 5. Template

```js
// PUT /things/:id — update a thing.
router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'id must be a positive integer' });
  }
  const { name } = req.body;
  if (typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({ error: 'name must be a non-empty string' });
  }
  const thing = store.updateThing(id, { name });
  if (!thing) {
    return res.status(404).json({ error: 'Thing not found' });
  }
  return res.json(thing);
});
```

## 6. Finish

- Add a one-line comment above each handler: `// METHOD /path — what it does.`
- Update `docs/api.md` for the new or changed endpoint, including its status codes.
- Add tests in `tests/` covering success, each `400`, and the `404`.
- Run `npm test` and `npm run lint`, and fix anything they report.
