# W3 · A1 — Connecting your CRUD to the database

A Task CRUD API that now stores its data in a real SQLite database instead
of an in-memory array. The API surface (URLs, request bodies, responses)
is unchanged from Assignment 1 — only the storage layer changed.

## Why SQLite

SQLite was chosen because it needs no separate server or installation —
the whole database lives in a single file (`tasks.db`) right next to the
code. That makes it perfect for learning how an API talks to a real
database before moving on to something like PostgreSQL or MySQL later.

This project uses Node's **built-in** `node:sqlite` module (available
from Node.js v22.5+) instead of a third-party package like
`better-sqlite3`. That means there's nothing to compile — no Python, no
C++ build tools, no native module headaches on Windows. It's still
experimental in Node, so you'll see a small warning in the console when
the server starts; that's expected and harmless for this assignment.

## Where the database file is stored

The database file is created automatically at:

```
tasks.db   (in the project root, next to server.js)
```

It is created the first time the server runs, and it is excluded from
git via `.gitignore` (so everyone gets a fresh database when they clone
the repo).

## Project structure

```
week3-crud-sqlite/
├── server.js      # Express app + all CRUD routes
├── db.js          # Opens tasks.db, creates the table, seeds example data
├── package.json
├── .gitignore
└── README.md
```

## How to start the project

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the server:
   ```bash
   npm start
   ```
3. The server runs at `http://localhost:3000`. On first run it will:
   - create `tasks.db`
   - create the `tasks` table
   - insert 3 example tasks

   You'll see a one-line `ExperimentalWarning: SQLite is an experimental
   feature...` in the console — that's normal, ignore it.

   Requires Node.js v22.5.0 or later (check with `node -v`). If you're on
   Node v22.5–v22.12, run `node --experimental-sqlite server.js` instead
   of `npm start`.

Restart the server as many times as you like — the example tasks are
only inserted once, and any changes you make will still be there.

## API Endpoints

| Method | Endpoint                  | Description                          |
|--------|----------------------------|---------------------------------------|
| GET    | `/tasks`                  | List all tasks                        |
| GET    | `/tasks?search=milk`      | Search tasks by title (SQL `LIKE`)    |
| GET    | `/tasks?done=true`        | Filter by completion status           |
| GET    | `/tasks?sort=title`       | Sort alphabetically by title          |
| GET    | `/tasks/:id`              | Get a single task                     |
| POST   | `/tasks`                  | Create a task (`{ "title": "..." }`)  |
| PUT    | `/tasks/:id`              | Update a task's title and/or `done`   |
| DELETE | `/tasks/:id`              | Delete a task                         |
| GET    | `/stats`                  | `{ total, completed, pending }`       |

Unknown ids return `404 { "error": "Task not found" }`.
Missing/invalid titles return `400 { "error": "Title is required" }`.

## Example requests (curl)

```bash
curl http://localhost:3000/tasks

curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Buy groceries"}'

curl -X PUT http://localhost:3000/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"done": true}'

curl -X DELETE http://localhost:3000/tasks/1
```

## Exploring the database directly (Stage 4)

Open `tasks.db` with [DB Browser for SQLite](https://sqlitebrowser.org/)
and try these queries:

```sql
-- List every task
SELECT * FROM tasks;

-- Show only completed tasks
SELECT * FROM tasks WHERE done = 1;

-- Count all tasks
SELECT COUNT(*) FROM tasks;

-- Mark every task as completed
UPDATE tasks SET done = 1;

-- Delete all completed tasks
DELETE FROM tasks WHERE done = 1;
```

Example query used while testing this project:

```sql
SELECT * FROM tasks WHERE done = 1;
```

Changing rows in DB Browser and then hitting `GET /tasks` in the API
immediately reflects the update — proof that the API and the database
are reading from the same source of truth.

> 📸 Add your own screenshot of DB Browser for SQLite here after you run
> the queries above, e.g. `![DB Browser screenshot](./screenshot.png)`

## Notes

- `created_at` / `updated_at` timestamps are stored for every task
  (optional extra from the assignment).
- `id`, `title`, and `done` match the schema required by the assignment;
  `created_at`/`updated_at` were added as an extra column set.
