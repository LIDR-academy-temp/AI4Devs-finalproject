import { ScenarioDefinition, type Category } from '../domain/scenario.ts';
import type { Db } from './connection.ts';

export function scenarioRepository(db: Db) {
  const parse = (definition: unknown) => ScenarioDefinition.parse(JSON.parse(definition as string));
  return {
    list: (category?: Category): ScenarioDefinition[] =>
      db
        .prepare(`SELECT definition FROM scenarios WHERE @category IS NULL OR category = @category ORDER BY milestone, rowid`)
        .pluck()
        .all({ category: category ?? null })
        .map(parse),
    find(id: string): ScenarioDefinition | undefined {
      const definition = db.prepare('SELECT definition FROM scenarios WHERE id = ?').pluck().get(id);
      return definition === undefined ? undefined : parse(definition);
    },
    upsert(s: ScenarioDefinition) {
      db.prepare(
        `INSERT INTO scenarios (id, category, name, source_type, definition, milestone)
         VALUES (@id, @category, @name, @sourceType, @definition, @milestone)
         ON CONFLICT (id) DO UPDATE SET category = excluded.category, name = excluded.name,
           source_type = excluded.source_type, definition = excluded.definition, milestone = excluded.milestone`,
      ).run({ ...s, source: undefined, delivery: undefined, expectations: undefined, sourceType: s.source.type, definition: JSON.stringify(s) });
    },
  };
}
