-- Turso / SQLite. Times: ISO 8601 in UTC. Lists: JSON. Safe to run again.
CREATE TABLE IF NOT EXISTS projects (
  id          TEXT PRIMARY KEY,
  title       TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image       TEXT,                 -- link to the file on Google Drive
  github      TEXT,
  demo        TEXT,
  skills      TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(skills)),
  section     TEXT NOT NULL DEFAULT 'main' CHECK (section IN ('main', 'other')),
  position    INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_projects_order ON projects(section, position);

CREATE TABLE IF NOT EXISTS events (
  id          TEXT PRIMARY KEY,
  title       TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  start_date  TEXT NOT NULL,
  end_date    TEXT NOT NULL DEFAULT '',   -- empty = still running
  tags        TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(tags)),
  deleted_at  TEXT
);
CREATE INDEX IF NOT EXISTS idx_events_start ON events(start_date);

CREATE TABLE IF NOT EXISTS tags (
  name  TEXT PRIMARY KEY,
  color TEXT
);

CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name          TEXT NOT NULL DEFAULT '',
  role          TEXT NOT NULL DEFAULT 'pending' CHECK (role IN ('pending', 'helper', 'friend', 'admin')),
  password_hash TEXT,                -- old accounts only, cleared at the first Google login
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  last_login_at TEXT
);

CREATE TABLE IF NOT EXISTS puzzles (
  id            TEXT PRIMARY KEY,
  title         TEXT NOT NULL DEFAULT '',
  description   TEXT NOT NULL DEFAULT '',
  initial_fen   TEXT NOT NULL,
  solution_uci  TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(solution_uci)),
  solution_tree TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(solution_tree)),
  position      INTEGER NOT NULL DEFAULT 0,
  enabled       INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0, 1)),
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);

-- puzzle_id may also name a Lichess puzzle, so there is no foreign key.
CREATE TABLE IF NOT EXISTS puzzle_solves (
  user_email TEXT NOT NULL COLLATE NOCASE,
  puzzle_id  TEXT NOT NULL,
  solved_at  TEXT NOT NULL,
  PRIMARY KEY (user_email, puzzle_id)
);

CREATE TABLE IF NOT EXISTS survey_schemas (
  filename   TEXT PRIMARY KEY,
  data       TEXT NOT NULL CHECK (json_valid(data)),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
