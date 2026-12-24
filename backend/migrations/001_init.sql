CREATE TABLE platforms (
  id              INTEGER PRIMARY KEY,
  name            TEXT NOT NULL UNIQUE,
  receiver_url    TEXT NOT NULL,
  allow_remote    INTEGER NOT NULL DEFAULT 0 CHECK (allow_remote IN (0, 1)),
  secret_source   TEXT NOT NULL CHECK (secret_source IN ('cli', 'manual')),
  key_last4       TEXT,
  dunning_outcome TEXT NOT NULL CHECK (dunning_outcome IN ('canceled', 'unpaid', 'past_due')),
  created_at      TEXT NOT NULL,
  archived_at     TEXT
);

CREATE TABLE platform_events (
  platform_id INTEGER NOT NULL REFERENCES platforms (id) ON DELETE CASCADE,
  event_type  TEXT NOT NULL,
  PRIMARY KEY (platform_id, event_type)
);

CREATE TABLE scenarios (
  id          TEXT PRIMARY KEY,
  category    TEXT NOT NULL CHECK (category IN ('positive', 'negative', 'edge', 'reliability', 'security')),
  name        TEXT NOT NULL,
  source_type TEXT NOT NULL CHECK (source_type IN ('sandbox', 'clock', 'fixture')),
  definition  TEXT NOT NULL CHECK (json_valid(definition)),
  milestone   INTEGER NOT NULL CHECK (milestone IN (1, 2, 3))
);

CREATE TABLE runs (
  id                  INTEGER PRIMARY KEY,
  batch_id            TEXT,
  platform_id         INTEGER NOT NULL REFERENCES platforms (id) ON DELETE RESTRICT,
  scenario_id         TEXT NOT NULL REFERENCES scenarios (id) ON DELETE RESTRICT,
  status              TEXT NOT NULL CHECK (status IN ('queued', 'running', 'passed', 'failed', 'error')),
  error_code          TEXT,
  error_message       TEXT,
  definition_snapshot TEXT NOT NULL CHECK (json_valid(definition_snapshot)),
  receiver_url        TEXT NOT NULL,
  test_clock_id       TEXT,
  created_at          TEXT NOT NULL,
  finished_at         TEXT,
  CHECK ((status = 'error') = (error_code IS NOT NULL))
);
-- One active run per platform; the rest wait as "queued".
CREATE UNIQUE INDEX runs_one_running ON runs (platform_id) WHERE status = 'running';
CREATE INDEX runs_by_platform ON runs (platform_id, created_at);
CREATE INDEX runs_by_scenario ON runs (scenario_id, status);
CREATE INDEX runs_by_batch ON runs (batch_id);

CREATE TABLE stripe_events (
  id              INTEGER PRIMARY KEY,
  platform_id     INTEGER NOT NULL REFERENCES platforms (id) ON DELETE RESTRICT,
  run_id          INTEGER REFERENCES runs (id) ON DELETE SET NULL,
  stripe_event_id TEXT NOT NULL,
  type            TEXT NOT NULL,
  origin          TEXT NOT NULL CHECK (origin IN ('cli', 'fixture')),
  signature_valid INTEGER NOT NULL CHECK (signature_valid IN (0, 1)),
  times_received  INTEGER NOT NULL DEFAULT 1,
  raw_body        TEXT NOT NULL,
  received_at     TEXT NOT NULL
);
-- Rejected events are kept too, so only valid ones must be unique.
CREATE UNIQUE INDEX stripe_events_unique ON stripe_events (platform_id, stripe_event_id) WHERE signature_valid = 1;
CREATE INDEX stripe_events_by_run ON stripe_events (run_id);

CREATE TABLE deliveries (
  id               INTEGER PRIMARY KEY,
  event_id         INTEGER NOT NULL REFERENCES stripe_events (id) ON DELETE CASCADE,
  run_id           INTEGER REFERENCES runs (id) ON DELETE CASCADE,
  seq              INTEGER NOT NULL,
  attempt          INTEGER NOT NULL,
  signature_mode   TEXT NOT NULL CHECK (signature_mode IN ('valid', 'invalid', 'missing', 'expired')),
  request_headers  TEXT NOT NULL,
  response_status  INTEGER,
  response_headers TEXT,
  response_body    TEXT,
  latency_ms       INTEGER,
  network_error    TEXT CHECK (network_error IN ('timeout', 'refused', 'dns', 'tls')),
  sent_at          TEXT NOT NULL,
  UNIQUE (run_id, seq),
  CHECK ((response_status IS NULL) <> (network_error IS NULL))
);
CREATE INDEX deliveries_by_event ON deliveries (event_id);

CREATE TABLE run_checks (
  id       INTEGER PRIMARY KEY,
  run_id   INTEGER NOT NULL REFERENCES runs (id) ON DELETE CASCADE,
  scope    TEXT NOT NULL CHECK (scope IN ('receiver', 'setup')),
  name     TEXT NOT NULL,
  expected TEXT NOT NULL,
  actual   TEXT,
  passed   INTEGER NOT NULL CHECK (passed IN (0, 1))
);
CREATE INDEX run_checks_by_run ON run_checks (run_id);

CREATE TABLE api_calls (
  id              INTEGER PRIMARY KEY,
  run_id          INTEGER NOT NULL REFERENCES runs (id) ON DELETE CASCADE,
  seq             INTEGER NOT NULL,
  method          TEXT NOT NULL,
  path            TEXT NOT NULL,
  idempotency_key TEXT,
  request_body    TEXT,
  response_status INTEGER,
  response_body   TEXT,
  created_at      TEXT NOT NULL,
  UNIQUE (run_id, seq)
);
