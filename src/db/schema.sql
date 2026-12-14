CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL COLLATE NOCASE UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  sid TEXT PRIMARY KEY,
  sess TEXT NOT NULL,
  expire INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS sessions_expire_idx ON sessions(expire);

CREATE TABLE IF NOT EXISTS cards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('kambing', 'sapi')),
  sequence_no INTEGER NOT NULL CHECK (sequence_no > 0),
  year INTEGER NOT NULL CHECK (year BETWEEN 2000 AND 2200),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (code, year),
  UNIQUE (type, year, sequence_no)
);

CREATE INDEX IF NOT EXISTS cards_year_type_idx ON cards(year, type, sequence_no);

CREATE TABLE IF NOT EXISTS registrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  card_id INTEGER NOT NULL UNIQUE REFERENCES cards(id) ON DELETE CASCADE,
  recipient_name TEXT NOT NULL,
  address TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  slaughter_fee INTEGER NOT NULL DEFAULT 0 CHECK (slaughter_fee >= 0),
  meat_portions TEXT NOT NULL DEFAULT '',
  is_collected INTEGER NOT NULL DEFAULT 0 CHECK (is_collected IN (0, 1)),
  registered_at TEXT NOT NULL DEFAULT (datetime('now')),
  collected_at TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS registrations_collected_idx ON registrations(is_collected);

CREATE TABLE IF NOT EXISTS sacrificers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  registration_id INTEGER NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
  position INTEGER NOT NULL CHECK (position BETWEEN 1 AND 7),
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  UNIQUE (registration_id, position)
);
