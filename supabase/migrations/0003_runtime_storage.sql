-- Runtime persistence for multiplayer rooms and learning records.
CREATE SCHEMA IF NOT EXISTS skillora_runtime;

CREATE TABLE IF NOT EXISTS skillora_runtime.room_states (
  id text PRIMARY KEY,
  room_code text NOT NULL UNIQUE,
  state jsonb NOT NULL,
  revision integer NOT NULL DEFAULT 0 CHECK (revision >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS room_states_updated_at_idx
  ON skillora_runtime.room_states (updated_at DESC);

CREATE TABLE IF NOT EXISTS skillora_runtime.learning_records (
  kind text NOT NULL CHECK (kind IN (
    'evaluation', 'profile', 'goal', 'assessment', 'private_assessment',
    'notification', 'program', 'subscription', 'progress', 'achievement'
  )),
  record_id text NOT NULL,
  owner_id text NOT NULL,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (kind, record_id)
);

CREATE INDEX IF NOT EXISTS learning_records_owner_idx
  ON skillora_runtime.learning_records (owner_id, kind);
