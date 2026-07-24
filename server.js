// server.js
// Same CRUD API as Assignment 1, but every endpoint now talks to SQLite
// instead of an in-memory array.

const express = require('express');
const db = require('./db');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// ---------- Stage 1: Read ----------

// GET /tasks
// Optional extras supported via query params:
//   ?search=milk   -> SQL LIKE search on title
//   ?done=true     -> filter by completion status
//   ?sort=title    -> order alphabetically
app.get('/tasks', (req, res) => {
  const { search, done, sort } = req.query;

  let query = 'SELECT * FROM tasks WHERE 1=1';
  const params = [];

  if (search) {
    query += ' AND title LIKE ?';
    params.push(`%${search}%`);
  }

  if (done !== undefined) {
    query += ' AND done = ?';
    params.push(done === 'true' ? 1 : 0);
  }

  query += sort === 'title' ? ' ORDER BY title ASC' : ' ORDER BY id ASC';

  const tasks = db.prepare(query).all(...params);
  res.json(tasks);
});

// GET /stats  (optional extra - uses SQL COUNT() instead of counting in JS)
app.get('/stats', (req, res) => {
  const total = db.prepare('SELECT COUNT(*) AS count FROM tasks').get().count;
  const completed = db.prepare('SELECT COUNT(*) AS count FROM tasks WHERE done = 1').get().count;
  res.json({ total, completed, pending: total - completed });
});

// GET /tasks/:id
app.get('/tasks/:id', (req, res) => {
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json(task);
});

// ---------- Stage 2: Create ----------

// POST /tasks
app.post('/tasks', (req, res) => {
  const { title } = req.body || {};

  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ error: 'Title is required' });
  }

  const result = db
    .prepare('INSERT INTO tasks (title, done) VALUES (?, 0)')
    .run(title.trim());

  const newTask = db
    .prepare('SELECT * FROM tasks WHERE id = ?')
    .get(result.lastInsertRowid);

  res.status(201).json(newTask);
});

// ---------- Stage 3: Update and Delete ----------

// PUT /tasks/:id
app.put('/tasks/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Task not found' });

  const { title, done } = req.body || {};

  if (title !== undefined && (typeof title !== 'string' || title.trim() === '')) {
    return res.status(400).json({ error: 'Title must be a non-empty string' });
  }

  const newTitle = title !== undefined ? title.trim() : existing.title;
  const newDone = done !== undefined ? (done ? 1 : 0) : existing.done;

  db.prepare(
    `UPDATE tasks
     SET title = ?, done = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(newTitle, newDone, req.params.id);

  const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  res.json(updated);
});

// DELETE /tasks/:id
app.delete('/tasks/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Task not found' });

  db.prepare('DELETE FROM tasks WHERE id = ?').run(req.params.id);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
