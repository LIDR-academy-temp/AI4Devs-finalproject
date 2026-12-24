import type { Check } from '../checker/schema.ts';
import type { RunErrorCode } from '../domain/errors.ts';
import { ScenarioDefinition, type Category } from '../domain/scenario.ts';
import type { ApiCall } from '../stripe/client.ts';
import type { Db } from './connection.ts';

export type RunStatus = 'queued' | 'running' | 'passed' | 'failed' | 'error';

export interface RunSummary {
  id: number;
  batchId: string | null;
  platformId: number;
  scenarioId: string;
  status: RunStatus;
  errorCode: RunErrorCode | null;
  createdAt: string;
  finishedAt: string | null;
}

export interface Run extends RunSummary {
  errorMessage: string | null;
  receiverUrl: string;
  testClockId: string | null;
  definition: ScenarioDefinition;
}

export interface RunFilter {
  platformId?: number | undefined;
  scenarioId?: string | undefined;
  category?: Category | undefined;
  status?: RunStatus | undefined;
  batchId?: string | undefined;
  from?: string | undefined;
}

export interface RunResult {
  status: 'passed' | 'failed' | 'error';
  errorCode: RunErrorCode | null;
  errorMessage: string | null;
  checks: Check[];
}

const SUMMARY = `r.id, r.batch_id AS batchId, r.platform_id AS platformId, r.scenario_id AS scenarioId, r.status,
  r.error_code AS errorCode, r.created_at AS createdAt, r.finished_at AS finishedAt`;
const WHERE = `(@platformId IS NULL OR r.platform_id = @platformId) AND (@scenarioId IS NULL OR r.scenario_id = @scenarioId)
  AND (@category IS NULL OR s.category = @category) AND (@status IS NULL OR r.status = @status)
  AND (@batchId IS NULL OR r.batch_id = @batchId) AND (@from IS NULL OR r.created_at >= @from)`;

export function runRepository(db: Db) {
  const params = (f: RunFilter) => ({
    platformId: f.platformId ?? null,
    scenarioId: f.scenarioId ?? null,
    category: f.category ?? null,
    status: f.status ?? null,
    batchId: f.batchId ?? null,
    from: f.from ?? null,
  });

  return {
    create(run: { batchId: string | null; platformId: number; receiverUrl: string; definition: ScenarioDefinition }): RunSummary {
      const id = db
        .prepare(
          `INSERT INTO runs (batch_id, platform_id, scenario_id, status, definition_snapshot, receiver_url, created_at)
           VALUES (?, ?, ?, 'queued', ?, ?, ?) RETURNING id`,
        )
        .pluck()
        .get(run.batchId, run.platformId, run.definition.id, JSON.stringify(run.definition), run.receiverUrl, new Date().toISOString());
      return db.prepare(`SELECT ${SUMMARY} FROM runs r WHERE r.id = ?`).get(id) as RunSummary;
    },
    find(id: number): Run | undefined {
      const row = db
        .prepare(
          `SELECT ${SUMMARY}, r.error_message AS errorMessage, r.receiver_url AS receiverUrl,
             r.test_clock_id AS testClockId, r.definition_snapshot AS definition FROM runs r WHERE r.id = ?`,
        )
        .get(id) as (Omit<Run, 'definition'> & { definition: string }) | undefined;
      return row && { ...row, definition: ScenarioDefinition.parse(JSON.parse(row.definition)) };
    },
    list: (filter: RunFilter, limit: number, before?: number): RunSummary[] =>
      db
        .prepare(
          `SELECT ${SUMMARY} FROM runs r JOIN scenarios s ON s.id = r.scenario_id
           WHERE ${WHERE} AND (@before IS NULL OR r.id < @before) ORDER BY r.id DESC LIMIT @limit`,
        )
        .all({ ...params(filter), before: before ?? null, limit }) as RunSummary[],
    stats(filter: RunFilter) {
      const from = `FROM runs r JOIN scenarios s ON s.id = r.scenario_id`;
      const counts = db
        .prepare(
          `SELECT count(*) AS total, count(*) FILTER (WHERE r.status = 'passed') AS passed,
             count(*) FILTER (WHERE r.status = 'failed') AS failed, count(*) FILTER (WHERE r.status = 'error') AS error
           ${from} WHERE ${WHERE}`,
        )
        .get(params(filter)) as { total: number; passed: number; failed: number; error: number };
      const average = db
        .prepare(`SELECT avg(d.latency_ms) ${from} JOIN deliveries d ON d.run_id = r.id WHERE ${WHERE}`)
        .pluck()
        .get(params(filter)) as number | null;
      return { ...counts, avgLatencyMs: average === null ? null : Math.round(average) };
    },
    lastOf: (platformId: number, scenarioId: string) =>
      (db
        .prepare(`SELECT ${SUMMARY} FROM runs r WHERE r.platform_id = ? AND r.scenario_id = ? ORDER BY r.id DESC LIMIT 1`)
        .get(platformId, scenarioId) as RunSummary | undefined) ?? null,
    hasActive: (platformId: number) =>
      db.prepare(`SELECT 1 FROM runs WHERE platform_id = ? AND status IN ('queued', 'running')`).get(platformId) !== undefined,
    /** Moves the oldest queued run of the platform to "running" and returns its ID. */
    startNext: (platformId: number) =>
      db
        .prepare(
          `UPDATE runs SET status = 'running'
           WHERE id = (SELECT min(id) FROM runs WHERE platform_id = ? AND status = 'queued') RETURNING id`,
        )
        .pluck()
        .get(platformId) as number | undefined,
    close: db.transaction((id: number, result: RunResult) => {
      const insert = db.prepare('INSERT INTO run_checks (run_id, scope, name, expected, actual, passed) VALUES (?, ?, ?, ?, ?, ?)');
      for (const c of result.checks) insert.run(id, c.scope, c.name, c.expected, c.actual, c.passed ? 1 : 0);
      db.prepare('UPDATE runs SET status = ?, error_code = ?, error_message = ?, finished_at = ? WHERE id = ?').run(
        result.status, result.errorCode, result.errorMessage, new Date().toISOString(), id,
      );
    }),
    setTestClock: (id: number, clockId: string) => void db.prepare('UPDATE runs SET test_clock_id = ? WHERE id = ?').run(clockId, id),
    saveApiCall: (runId: number, call: ApiCall) =>
      void db
        .prepare(
          `INSERT INTO api_calls (run_id, seq, method, path, idempotency_key, request_body, response_status, response_body, created_at)
           VALUES (@runId, (SELECT count(*) + 1 FROM api_calls WHERE run_id = @runId), @method, @path, @idempotencyKey,
             @requestBody, @responseStatus, @responseBody, @createdAt)`,
        )
        .run({
          ...call,
          runId,
          requestBody: call.requestBody && JSON.stringify(call.requestBody),
          responseBody: call.responseBody === null ? null : JSON.stringify(call.responseBody),
          createdAt: new Date().toISOString(),
        }),
    apiCallsOf: (id: number): (ApiCall & { seq: number })[] =>
      (db
        .prepare(
          `SELECT seq, method, path, idempotency_key AS idempotencyKey, request_body AS requestBody,
             response_status AS responseStatus, response_body AS responseBody FROM api_calls WHERE run_id = ? ORDER BY seq`,
        )
        .all(id) as (Omit<ApiCall, 'requestBody' | 'responseBody'> & { seq: number; requestBody: string | null; responseBody: string | null })[])
        .map((call) => ({ ...call, requestBody: JSON.parse(call.requestBody ?? 'null'), responseBody: JSON.parse(call.responseBody ?? 'null') })),
    checksOf: (id: number): Check[] =>
      (db.prepare('SELECT scope, name, expected, actual, passed FROM run_checks WHERE run_id = ? ORDER BY id').all(id) as
        (Omit<Check, 'passed'> & { passed: number })[]).map((c) => ({ ...c, passed: c.passed === 1 })),
    /** A run left open by a crash would block its platform forever. */
    closeInterrupted: () =>
      db
        .prepare(
          `UPDATE runs SET status = 'error', error_code = 'INTERRUPTED', finished_at = ?,
             error_message = 'The backend stopped before this run finished. Run it again.'
           WHERE status IN ('queued', 'running')`,
        )
        .run(new Date().toISOString()).changes,
  };
}
