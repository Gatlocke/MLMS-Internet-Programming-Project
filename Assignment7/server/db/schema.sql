CREATE TABLE IF NOT EXISTS profiles (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  classes TEXT[] NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT profiles_name_length
    CHECK (char_length(btrim(name)) BETWEEN 1 AND 120),

  CONSTRAINT profiles_classes_count
    CHECK (cardinality(classes) BETWEEN 1 AND 20),

  CONSTRAINT profiles_classes_one_dimension
    CHECK (array_ndims(classes) = 1),

  CONSTRAINT profiles_classes_no_nulls
    CHECK (array_position(classes, NULL) IS NULL),

  CONSTRAINT profiles_classes_no_empty_strings
    CHECK (array_position(classes, '') IS NULL)
);

--Study Groups Table
CREATE TABLE IF NOT EXISTS study_groups (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  class_code TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT study_groups_name_length
    CHECK (char_length(btrim(name)) BETWEEN 1 AND 120),

  CONSTRAINT study_groups_class_code_length
    CHECK (char_length(btrim(class_code)) BETWEEN 1 AND 30)
);
-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT users_username_length
    CHECK (char_length(username) BETWEEN 3 AND 50),

  CONSTRAINT users_username_format
    CHECK (username ~ '^[a-z0-9_]+$')
);

-- Authentication Sessions Table
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT sessions_user_fk
    FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON DELETE CASCADE
);

-- Authentication Session Indexes
CREATE INDEX IF NOT EXISTS sessions_user_id_idx
  ON sessions(user_id);

CREATE INDEX IF NOT EXISTS sessions_expires_at_idx
  ON sessions(expires_at);

  -- Associate student profiles with registered users
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS user_id INTEGER
REFERENCES users(id)
ON DELETE SET NULL;

-- Restrict each user to one student profile
CREATE UNIQUE INDEX IF NOT EXISTS profiles_user_id_idx
ON profiles(user_id);

-- Persistent Study Requests Table
CREATE TABLE IF NOT EXISTS study_requests (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

  sender_user_id INTEGER NOT NULL
    REFERENCES users(id)
    ON DELETE CASCADE,

  recipient_profile_id INTEGER NOT NULL
    REFERENCES profiles(id)
    ON DELETE CASCADE,

  status TEXT NOT NULL DEFAULT 'pending',

  created_at TIMESTAMPTZ NOT NULL
    DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT study_requests_valid_status
    CHECK (status IN ('pending', 'accepted', 'declined')),

  CONSTRAINT study_requests_unique
    UNIQUE (sender_user_id, recipient_profile_id)
);

-- Index for retrieving received study requests
CREATE INDEX IF NOT EXISTS study_requests_recipient_idx
ON study_requests(recipient_profile_id);