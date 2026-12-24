import type { NetworkError } from '../checker/schema.ts';
import type { SignatureMode } from '../domain/scenario.ts';
import type { Db } from './connection.ts';

export interface StoredEvent {
  id: number;
  platformId: number;
  runId: number | null;
  stripeEventId: string;
  type: string;
  origin: 'cli' | 'fixture';
  signatureValid: boolean;
  timesReceived: number;
  rawBody: string;
  receivedAt: string;
}

export interface Delivery {
  id: number;
  eventId: number;
  eventType: string;
  seq: number;
  attempt: number;
  signatureMode: SignatureMode;
  requestHeaders: Record<string, string>;
  responseStatus: number | null;
  responseHeaders: Record<string, string> | null;
  responseBody: string | null;
  latencyMs: number | null;
  networkError: NetworkError | null;
  sentAt: string;
}

export type NewEvent = Omit<StoredEvent, 'id' | 'timesReceived' | 'receivedAt'>;
export type NewDelivery = Omit<Delivery, 'id' | 'eventType'> & { runId: number | null };

export interface EventFilter {
  platformId?: number | undefined;
  runId?: number | undefined;
  type?: string | undefined;
  unassigned?: boolean | undefined;
  before?: number | undefined;
  limit: number;
}

const EVENT = `id, platform_id AS platformId, run_id AS runId, stripe_event_id AS stripeEventId, type, origin,
  signature_valid AS signatureValid, times_received AS timesReceived, raw_body AS rawBody, received_at AS receivedAt`;
const DELIVERY = `d.id, d.event_id AS eventId, e.type AS eventType, d.seq, d.attempt, d.signature_mode AS signatureMode,
  d.request_headers AS requestHeaders, d.response_status AS responseStatus, d.response_headers AS responseHeaders,
  d.response_body AS responseBody, d.latency_ms AS latencyMs, d.network_error AS networkError, d.sent_at AS sentAt`;

type Raw<T> = { [K in keyof T]: never } & Record<string, never>;

export function eventRepository(db: Db) {
  const toEvent = (row: unknown): StoredEvent => {
    const event = row as Raw<StoredEvent>;
    return { ...event, signatureValid: event.signatureValid === 1 };
  };
  const toDelivery = (row: unknown): Delivery => {
    const delivery = row as Raw<Delivery>;
    return {
      ...delivery,
      requestHeaders: JSON.parse(delivery.requestHeaders),
      responseHeaders: delivery.responseHeaders === null ? null : JSON.parse(delivery.responseHeaders),
    };
  };
  const find = (id: number): StoredEvent | undefined => {
    const row = db.prepare(`SELECT ${EVENT} FROM stripe_events WHERE id = ?`).get(id);
    return row === undefined ? undefined : toEvent(row);
  };

  return {
    find,
    lastId: () => (db.prepare('SELECT coalesce(max(id), 0) FROM stripe_events').pluck().get() as number),
    /** Verified events that belong to no run yet, oldest first. */
    unassignedSince: (platformId: number, id: number): StoredEvent[] =>
      db
        .prepare(`SELECT ${EVENT} FROM stripe_events WHERE platform_id = ? AND id > ? AND run_id IS NULL AND signature_valid = 1 ORDER BY id`)
        .all(platformId, id)
        .map(toEvent),
    assign: (id: number, runId: number) => void db.prepare('UPDATE stripe_events SET run_id = ? WHERE id = ?').run(runId, id),
    /** Stores the event. If the platform already had it, only counts it once more. */
    save(event: NewEvent): StoredEvent {
      const id = db
        .prepare(
          `INSERT INTO stripe_events (platform_id, run_id, stripe_event_id, type, origin, signature_valid, raw_body, received_at)
           VALUES (@platformId, @runId, @stripeEventId, @type, @origin, @signatureValid, @rawBody, @receivedAt)
           ON CONFLICT (platform_id, stripe_event_id) WHERE signature_valid = 1
           DO UPDATE SET times_received = times_received + 1
           RETURNING id`,
        )
        .pluck()
        .get({ ...event, signatureValid: event.signatureValid ? 1 : 0, receivedAt: new Date().toISOString() });
      return find(id as number)!;
    },
    list: (filter: EventFilter): StoredEvent[] =>
      db
        .prepare(
          `SELECT ${EVENT} FROM stripe_events
           WHERE (@platformId IS NULL OR platform_id = @platformId) AND (@runId IS NULL OR run_id = @runId)
             AND (@type IS NULL OR type = @type) AND (@unassigned = 0 OR run_id IS NULL)
             AND (@before IS NULL OR id < @before)
           ORDER BY id DESC LIMIT @limit`,
        )
        .all({
          platformId: filter.platformId ?? null,
          runId: filter.runId ?? null,
          type: filter.type ?? null,
          unassigned: filter.unassigned ? 1 : 0,
          before: filter.before ?? null,
          limit: filter.limit,
        })
        .map(toEvent),
    saveDelivery(delivery: NewDelivery): Delivery {
      const id = db
        .prepare(
          `INSERT INTO deliveries (event_id, run_id, seq, attempt, signature_mode, request_headers, response_status,
             response_headers, response_body, latency_ms, network_error, sent_at)
           VALUES (@eventId, @runId, @seq, @attempt, @signatureMode, @requestHeaders, @responseStatus,
             @responseHeaders, @responseBody, @latencyMs, @networkError, @sentAt) RETURNING id`,
        )
        .pluck()
        .get({
          ...delivery,
          requestHeaders: JSON.stringify(delivery.requestHeaders),
          responseHeaders: delivery.responseHeaders && JSON.stringify(delivery.responseHeaders),
        });
      return toDelivery(
        db.prepare(`SELECT ${DELIVERY} FROM deliveries d JOIN stripe_events e ON e.id = d.event_id WHERE d.id = ?`).get(id),
      );
    },
    deliveriesOf: (by: 'run' | 'event', id: number): Delivery[] =>
      db
        .prepare(
          `SELECT ${DELIVERY} FROM deliveries d JOIN stripe_events e ON e.id = d.event_id
           WHERE ${by === 'run' ? 'd.run_id' : 'd.event_id'} = ? ORDER BY d.seq, d.id`,
        )
        .all(id)
        .map(toDelivery),
  };
}
