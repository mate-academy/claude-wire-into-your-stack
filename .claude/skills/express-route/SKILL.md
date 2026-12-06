---
name: express-route
description: Adding or changing a route in this Express API — router file, registration in server.js, data access via db/store.js, validation, JSON error responses, tests and docs/api.md. Use when creating or modifying anything in routes/.
---

# Adding or changing a route in this API

Follow the conventions that already exist in this repo. Match the style of routes/users.js and tests/users.test.js; when in doubt, copy their patterns.

## 1. Router file

- One file per resource in routes/, named after the resource: users.js, health.js.
- CommonJS only: require / module.exports. No import / export.
- The file creates const router = express.Router() and ends with module.exports = router.
- Paths inside the router are relative ('/', '/:id'). The base path is set only in server.js.
- Put a comment above every handler in the form // METHOD /full/path — what it does.

```js
const express = require('express');
const store = require('../db/store');

const router = express.Router();

// GET /products/:id — returns one product by id
router.get('/:id', (req, res) => {
  const product = store.getProduct(Number(req.params.id));

  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  return res.json(product);
});

module.exports = router;
```

## 2. Registering the router

- Register a new router in server.js next to the existing ones: app.use('/products', productsRouter).
- express.json() is already applied globally. Do not add it inside routers.
- Do not change how app is exported or the require.main === module check around listen: tests import app without opening a port.

## 3. Data access

- Read and write data only through db/store.js. Routers never keep their own state.
- When a record does not exist, the store returns undefined; the route turns that into a 404.
- When adding a new resource to the store, add its seed data inside seed() (reset() just calls seed()). Tests depend on it.

## 4. Validation

- Validate by hand inside the handler. Do not add joi, zod or validation middleware.
- Destructure first: const { name, email } = req.body.
- POST: every required field must be truthy, otherwise respond 400.
- PUT (partial update): at least one field must be not undefined, otherwise respond 400.
- Convert :id with Number(req.params.id). An invalid id leads to "not found" (404), as in existing routes.
- Return errors immediately: return res.status(400).json({ error: '...' }).

## 5. Responses

- Error body is always { "error": "<message>" }, where the message is a short English sentence, e.g. 'User not found'.
- Status codes:
  - 400 bad request body
  - 404 record not found
  - 201 record created
  - 200 default res.json(...)
- A successful response is the object or array itself, with no { data } wrapper.
- There is no global error handler: each route handles its own errors.

## 6. Tests

- Put tests in tests/<resource>.test.js.
- Use node:test, node:assert and supertest. Import app from ../server and call request(app).get(...).
- Start with test.beforeEach(() => store.reset()) so every test begins with the seed data (two users with ids 1 and 2).
- One test() checks one scenario. Name it 'METHOD /path expected behaviour'.
- Assert the status code and the key fields of the body.
- For every new or changed route cover at least: the success case, the 404 case where an id is involved, and the 400 case where a body is validated.

```js
const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../server');
const store = require('../db/store');

test.beforeEach(() => store.reset());

test('GET /products/:id returns 404 for unknown id', async () => {
  const res = await request(app).get('/products/999');

  assert.equal(res.status, 404);
  assert.equal(res.body.error, 'Product not found');
});
```

## 7. Documentation

- Describe every new or changed route in docs/api.md: method, path, request body and response codes.

## 8. Before finishing

Run both checks that CI runs (Node 20) and fix any failures:

```bash
npm run lint
npm test
```

## Known gaps: do not "fix" silently

The repo currently has no 400-response tests, no tests for /health, no check that :id is a number and no email format check. Keep existing behaviour consistent with the rules above. If a task would benefit from closing one of these gaps, mention it to the user instead of changing the convention on your own.
