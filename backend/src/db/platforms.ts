import type { DunningOutcome } from '../domain/scenario.ts';
import type { Db } from './connection.ts';

export interface Platform {
  id: number;
  name: string;
  receiverUrl: string;
  allowRemote: boolean;
  keyLast4: string | null;
  secretSource: 'cli' | 'manual';
  dunningOutcome: DunningOutcome;
  subscribedEvents: string[];
}

export type PlatformFields = Omit<Platform, 'id'>;

interface Row {
  id: number;
  name: string;
  receiver_url: string;
  allow_remote: number;
  secret_source: Platform['secretSource'];
  key_last4: string | null;
  dunning_outcome: Platform['dunningOutcome'];
}

export function platformRepository(db: Db) {
  const eventsOf = db.prepare('SELECT event_type FROM platform_events WHERE platform_id = ? ORDER BY event_type').pluck();
  const toPlatform = (row: Row): Platform => ({
    id: row.id,
    name: row.name,
    receiverUrl: row.receiver_url,
    allowRemote: row.allow_remote === 1,
    keyLast4: row.key_last4,
    secretSource: row.secret_source,
    dunningOutcome: row.dunning_outcome,
    subscribedEvents: eventsOf.all(row.id) as string[],
  });
  const values = (p: PlatformFields) => ({ ...p, allowRemote: p.allowRemote ? 1 : 0, subscribedEvents: undefined });

  function setEvents(id: number, events: string[]) {
    db.prepare('DELETE FROM platform_events WHERE platform_id = ?').run(id);
    const insert = db.prepare('INSERT OR IGNORE INTO platform_events VALUES (?, ?)');
    for (const event of events) insert.run(id, event);
  }

  const repository = {
    list: () =>
      (db.prepare('SELECT * FROM platforms WHERE archived_at IS NULL ORDER BY id').all() as Row[]).map(toPlatform),
    find(id: number): Platform | undefined {
      const row = db.prepare('SELECT * FROM platforms WHERE id = ? AND archived_at IS NULL').get(id) as Row | undefined;
      return row && toPlatform(row);
    },
    nameTaken: (name: string, exceptId = 0) =>
      db.prepare('SELECT 1 FROM platforms WHERE name = ? AND id <> ?').get(name, exceptId) !== undefined,
    create: db.transaction((fields: PlatformFields): Platform => {
      const { lastInsertRowid } = db
        .prepare(
          `INSERT INTO platforms (name, receiver_url, allow_remote, secret_source, key_last4, dunning_outcome, created_at)
           VALUES (@name, @receiverUrl, @allowRemote, @secretSource, @keyLast4, @dunningOutcome, @createdAt)`,
        )
        .run({ ...values(fields), createdAt: new Date().toISOString() });
      setEvents(Number(lastInsertRowid), fields.subscribedEvents);
      return repository.find(Number(lastInsertRowid))!;
    }),
    update: db.transaction((platform: Platform): Platform => {
      db.prepare(
        `UPDATE platforms SET name = @name, receiver_url = @receiverUrl, allow_remote = @allowRemote,
           secret_source = @secretSource, key_last4 = @keyLast4, dunning_outcome = @dunningOutcome WHERE id = @id`,
      ).run(values(platform) as object);
      setEvents(platform.id, platform.subscribedEvents);
      return repository.find(platform.id)!;
    }),
    archive: (id: number) =>
      void db.prepare('UPDATE platforms SET archived_at = ? WHERE id = ?').run(new Date().toISOString(), id),
  };
  return repository;
}
