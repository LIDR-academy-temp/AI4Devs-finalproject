import { randomBytes } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { config, paths } from '../config.ts';
import { eventTypes, ScenarioDefinition } from '../domain/scenario.ts';
import { openDatabase, type Db } from './connection.ts';
import { migrate } from './migrate.ts';
import { createRepositories } from './repositories.ts';
import { fileSecretStore, writePrivateFile, type SecretStore } from './secretStore.ts';

export function readScenarios(dir = paths.scenarios): ScenarioDefinition[] {
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((file) => {
      const parsed = ScenarioDefinition.safeParse(JSON.parse(readFileSync(join(dir, file), 'utf8')));
      if (!parsed.success) throw new Error(`${file}: ${z.prettifyError(parsed.error)}`);
      if (`${parsed.data.id}.json` !== file) throw new Error(`${file}: the id is ${parsed.data.id}`);
      return parsed.data;
    });
}

const DEMO_MODES = [
  ['Demo: healthy', 'healthy'],
  ['Demo: always 500', 'broken_500'],
  ['Demo: accepts bad signatures', 'lax_signature'],
] as const;

/** Not a secret: only the simulator accepts it. */
const SIMULATED_KEY = 'sk_test_simulated';

/** Loads the catalog and one platform per mode of the demo receiver. Safe to run again. */
export function seed(db: Db, secrets: SecretStore, demoSecret: string, scenarios = readScenarios(), apiKey?: string) {
  const { scenarios: catalog, platforms } = createRepositories(db);
  // Everything the catalog needs. account.updated stays out, for the scenario of the unsubscribed event.
  const subscribedEvents = [...new Set([...scenarios.flatMap(eventTypes), 'customer.subscription.deleted'])].sort();
  db.transaction(() => {
    for (const scenario of scenarios) catalog.upsert(scenario);
    for (const [name, mode] of DEMO_MODES) {
      if (platforms.nameTaken(name)) continue;
      const platform = platforms.create({
        name,
        receiverUrl: `${config.demoReceiverUrl}/webhooks/${mode}`,
        allowRemote: false,
        keyLast4: apiKey?.slice(-4) ?? null,
        secretSource: 'manual',
        dunningOutcome: 'canceled',
        subscribedEvents,
      });
      secrets.set(platform.id, { signingSecret: demoSecret, ...(apiKey && { apiKey }) });
    }
  })();
  return { scenarios: scenarios.length, platforms: platforms.list().length };
}

/** Random and per machine: no signing secret is ever committed. */
function demoSecret(): string {
  if (!existsSync(paths.demoSecret)) writePrivateFile(paths.demoSecret, `whsec_${randomBytes(24).toString('hex')}`);
  return readFileSync(paths.demoSecret, 'utf8').trim();
}

if (import.meta.main) {
  const db = openDatabase(paths.database);
  migrate(db);
  const result = seed(db, fileSecretStore(paths.secrets), demoSecret(), readScenarios(), config.simulatedStripe && SIMULATED_KEY);
  console.log(`Seeded ${result.scenarios} scenarios. Platforms: ${result.platforms}`);
}
