import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { paths } from '../config.ts';
import { openDatabase, type Db } from './connection.ts';

/** Applies the pending .sql files in order, each in its own transaction. Returns their names. */
export function migrate(db: Db, dir = paths.migrations): string[] {
  db.exec('CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)');
  const applied = new Set(db.prepare('SELECT name FROM schema_migrations').pluck().all());
  const pending = readdirSync(dir).filter((f) => f.endsWith('.sql') && !applied.has(f)).sort();
  for (const name of pending) {
    db.transaction(() => {
      db.exec(readFileSync(join(dir, name), 'utf8'));
      db.prepare('INSERT INTO schema_migrations VALUES (?, ?)').run(name, new Date().toISOString());
    })();
  }
  return pending;
}

if (import.meta.main) {
  const done = migrate(openDatabase(paths.database));
  console.log(done.length ? `Applied: ${done.join(', ')}` : 'Nothing to migrate');
}
