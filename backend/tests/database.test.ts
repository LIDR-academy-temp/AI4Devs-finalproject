import { mkdtempSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { Db } from '../src/db/connection.ts';
import { migrate } from '../src/db/migrate.ts';
import { createRepositories } from '../src/db/repositories.ts';
import { fileSecretStore, type SecretStore } from '../src/db/secretStore.ts';
import { seed } from '../src/db/seed.ts';
import { ScenarioDefinition } from '../src/domain/scenario.ts';
import { eventSources } from '../src/sources/index.ts';
import { fixtures, scenarios, SECRET, seededDatabase } from './support.ts';

let db: Db;
let secrets: SecretStore;
beforeEach(() => ({ db, secrets } = seededDatabase()));
afterEach(() => void db.close());

const count = (table: string) => db.prepare(`SELECT count(*) FROM ${table}`).pluck().get();
const insertRun = (platformId: number | null, status: string, errorCode: string | null = null) =>
  db.prepare(`INSERT INTO runs (platform_id, scenario_id, status, error_code, definition_snapshot, receiver_url, created_at)
              VALUES (?, 'sec-valid', ?, ?, '{}', 'http://localhost', '2026-01-01')`).run(platformId, status, errorCode);

describe('migrations and seed', () => {
  it('migrating twice changes nothing', () => expect(migrate(db)).toEqual([]));
  it('seeding twice leaves 24 scenarios and 3 demo platforms', () => {
    seed(db, secrets, SECRET, scenarios);
    expect([count('scenarios'), count('platforms')]).toEqual([24, 3]);
  });
  it('every fixture scenario has its samples and valid data', () => {
    const { fixture } = eventSources(fixtures, createRepositories(db));
    for (const s of scenarios.filter((s) => s.source.type === 'fixture')) expect(() => fixture.validate(s), s.id).not.toThrow();
  });
  it('every sandbox and clock scenario has its recipe and valid data', () => {
    const sources = eventSources(fixtures, createRepositories(db));
    for (const s of scenarios.filter((s) => s.source.type !== 'fixture')) expect(() => sources[s.source.type].validate(s), s.id).not.toThrow();
  });
  it('rejects a scenario with a field that does not exist', () =>
    expect(ScenarioDefinition.safeParse({ ...scenarios[0], extra: 1 }).success).toBe(false));
});

describe('the database rejects', () => {
  it('a run without a platform', () => expect(() => insertRun(null, 'queued')).toThrow(/NOT NULL/));
  it('a run of an unknown platform', () => expect(() => insertRun(99, 'queued')).toThrow(/FOREIGN KEY/));
  it('a second running run on the same platform', () => {
    insertRun(1, 'running');
    insertRun(1, 'queued');
    insertRun(2, 'running');
    expect(() => insertRun(1, 'running')).toThrow(/UNIQUE/);
  });
  it('an error without a code, and a code without an error', () => {
    expect(() => insertRun(1, 'error')).toThrow(/CHECK/);
    expect(() => insertRun(1, 'failed', 'INVALID_KEY')).toThrow(/CHECK/);
  });
  it('a delivery with both a response and a network error, or with neither', () => {
    db.prepare(`INSERT INTO stripe_events (id, platform_id, stripe_event_id, type, origin, signature_valid, raw_body, received_at)
                VALUES (1, 1, 'evt_1', 'x', 'fixture', 1, '{}', '2026-01-01')`).run();
    const insert = (status: number | null, error: string | null) =>
      db.prepare(`INSERT INTO deliveries (event_id, seq, attempt, signature_mode, request_headers, response_status, network_error, sent_at)
                  VALUES (1, 1, 1, 'valid', '{}', ?, ?, '2026-01-01')`).run(status, error);
    expect(() => insert(200, 'timeout')).toThrow(/CHECK/);
    expect(() => insert(null, null)).toThrow(/CHECK/);
    expect(() => insert(200, null)).not.toThrow();
  });
});

it('keeps secrets in a file only the user can read', () => {
  const file = join(mkdtempSync(join(tmpdir(), 'studio-')), 'secrets.json');
  const store = fileSecretStore(file);
  store.set(1, { apiKey: 'a' });
  store.set(1, { signingSecret: 'b' });
  expect(fileSecretStore(file).get(1)).toEqual({ apiKey: 'a', signingSecret: 'b' });
  expect(statSync(file).mode & 0o777).toBe(0o600);
});
