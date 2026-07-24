// db.js
// Sets up the SQLite database, creates the "tasks" table if it doesn't
// already exist, and seeds 3 example tasks the very first time it runs.

const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const dbPath = path.join(__dirname, 'tasks.db');
const db = new DatabaseSync(dbPath);

// Stage 0: create the table if it doesn't already exist
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    done BOOLEAN NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

// Stage 0: insert 3 example tasks only if the table is empty
const { count } = db.prepare('SELECT COUNT(*) AS count FROM tasks').get();

if (count === 0) {
  const insert = db.prepare('INSERT INTO tasks (title, done) VALUES (?, ?)');
  const seedTasks = [
    ['Buy milk', 0],
    ['Learn SQL', 0],
    ['Finish assignment', 0]
  ];

  db.exec('BEGIN');
  for (const [title, done] of seedTasks) insert.run(title, done);
  db.exec('COMMIT');

  console.log('Seeded 3 example tasks into tasks.db');
}

module.exports = db;
