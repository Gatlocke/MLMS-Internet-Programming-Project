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
