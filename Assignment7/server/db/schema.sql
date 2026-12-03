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

CREATE TABLE IF NOT EXISTS study_requests (
  id SERIAL PRIMARY KEY,
  from_profile_id INTEGER NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  to_profile_id INTEGER NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (from_profile_id <> to_profile_id),
  UNIQUE (from_profile_id, to_profile_id)
  ); 

  CREATE TABLE IF NOT EXISTS study_groups (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  class_code TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

