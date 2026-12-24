import type { Db } from './connection.ts';
import { eventRepository } from './events.ts';
import { platformRepository } from './platforms.ts';
import { runRepository } from './runs.ts';
import { scenarioRepository } from './scenarios.ts';

export const createRepositories = (db: Db) => ({
  platforms: platformRepository(db),
  scenarios: scenarioRepository(db),
  runs: runRepository(db),
  events: eventRepository(db),
});
export type Repositories = ReturnType<typeof createRepositories>;
