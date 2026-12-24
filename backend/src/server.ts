import { buildApp } from './app.ts';
import { config, paths } from './config.ts';
import { openDatabase } from './db/connection.ts';
import { migrate } from './db/migrate.ts';
import { fileSecretStore } from './db/secretStore.ts';
import { loadFixtures } from './sources/fixture.ts';

const db = openDatabase(paths.database);
migrate(db);
const { app, context } = buildApp({
  db,
  secrets: fileSecretStore(paths.secrets),
  fixtures: loadFixtures(paths.fixtures),
  simulatedStripe: config.simulatedStripe,
});

// However this process ends, no Stripe CLI is left running.
process.once('exit', () => context.listeners.stopAll());
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.once(signal, () => process.exit(0));

await app.listen({ host: config.host, port: config.port });
console.log(`API ready on http://${config.host}:${config.port}${config.simulatedStripe ? ' (simulated Stripe)' : ''}`);
