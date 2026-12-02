const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../server');
const store = require('../db/store');

test.beforeEach(() => store.reset());

test('GET /tasks returns the seeded list', async () => {
  const res = await request(app).get('/tasks');
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body));
  assert.equal(res.body.length, 2);
});

test('GET /tasks/:id returns 404 for a missing task', async () => {
  const res = await request(app).get('/tasks/999');
  assert.equal(res.status, 404);
});

test('POST /tasks creates a task', async () => {
  const res = await request(app).post('/tasks').send({ title: 'Review PR' });
  assert.equal(res.status, 201);
  assert.equal(res.body.title, 'Review PR');
  assert.ok(res.body.id);
});

test('POST /tasks returns 400 when title is missing', async () => {
  const res = await request(app).post('/tasks').send({});
  assert.equal(res.status, 400);
});
