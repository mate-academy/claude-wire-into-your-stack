const express = require('express');
const store = require('../db/store');

const router = express.Router();

// GET /tasks — list all tasks.
router.get('/', (req, res) => {
  res.json(store.listTasks());
});

// GET /tasks/:id — fetch one task, or 404 if it doesn't exist.
router.get('/:id', (req, res) => {
  const task = store.getTask(Number(req.params.id));
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  return res.json(task);
});

// POST /tasks — create a task. Requires title.
router.post('/', (req, res) => {
  const { title } = req.body;
  if (!title) {
    return res.status(400).json({ error: 'title is required' });
  }
  const task = store.createTask({ title });
  return res.status(201).json(task);
});

module.exports = router;
