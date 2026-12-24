import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import { buildReceiver } from '../../demo-receiver/src/receiver.ts';
import { buildSimulator } from '../../stripe-simulator/src/simulator.ts';
import { buildApp, type AppOptions } from '../src/app.ts';
import { paths } from '../src/config.ts';
import { openDatabase } from '../src/db/connection.ts';
import { migrate } from '../src/db/migrate.ts';
import { memorySecretStore } from '../src/db/secretStore.ts';
import { readScenarios, seed } from '../src/db/seed.ts';
import { loadFixtures } from '../src/sources/fixture.ts';

export const SECRET = 'whsec_testonly';
export const scenarios = readScenarios();
export const fixtures = loadFixtures(paths.fixtures);

export function seededDatabase() {
  const db = openDatabase(':memory:');
  migrate(db);
  const secrets = memorySecretStore();
  seed(db, secrets, SECRET, scenarios);
  return { db, secrets };
}

/** The real API with an in-memory database, and the demo receiver on a free port. */
export async function startStudio(options: Partial<AppOptions> = {}) {
  const receiver = buildReceiver(() => [SECRET]);
  await receiver.listen({ host: '127.0.0.1', port: 0 });
  const base = `http://127.0.0.1:${(receiver.server.address() as AddressInfo).port}/webhooks`;
  const { db, secrets } = seededDatabase();
  db.prepare(`UPDATE platforms SET receiver_url = ? || substr(receiver_url, instr(receiver_url, '/webhooks') + 9)`).run(base);
  const { app, context } = buildApp({ db, secrets, fixtures, stripeCli: SILENT_CLI, ...options });

  const call = async (method: 'GET' | 'POST' | 'PATCH', url: string, payload?: object) => {
    const response = await app.inject({ method, url, ...(payload && { payload }) });
    return { status: response.statusCode, body: response.json(), text: response.body, headers: response.headers };
  };
  return {
    app, db, secrets, context, receiver, base, call,
    /** Launches runs, waits for them and returns their detail. */
    async run(body: object) {
      const created = await call('POST', '/api/runs', body);
      if (created.status !== 202) throw new Error(created.text);
      await context.runner.idle();
      return Promise.all(created.body.runs.map(async (r: { id: number }) => (await call('GET', `/api/runs/${r.id}`)).body));
    },
    close: async () => {
      await app.close();
      await receiver.close();
      db.close();
    },
  };
}

/**
 * The Studio against the simulated Stripe: a real CLI process, real HTTP and real signatures.
 * The healthy platform has a key and its listener is ready.
 */
export async function startWithStripe(options: Partial<AppOptions> = {}) {
  const simulator = buildSimulator();
  await simulator.app.listen({ host: '127.0.0.1', port: 0 });
  const studio = await startStudio({
    simulatedStripe: urlOf(simulator.app), stripeCli: SIMULATED_CLI, retryMs: [50, 50, 50], selfUrl: () => urlOf(studio.app), ...options,
  });
  await studio.app.listen({ host: '127.0.0.1', port: 0 });
  await studio.call('PATCH', `/api/platforms/${HEALTHY}`, { apiKey: 'sk_test_simulated' });
  await until(() => studio.context.listeners.get(HEALTHY).state === 'ready');
  return {
    ...studio, simulator,
    /** The scenario gives up sooner, for the tests about events that never arrive. */
    shorten: (id: string, timeoutMs: number) =>
      studio.context.repositories.scenarios.upsert({ ...studio.context.repositories.scenarios.find(id)!, timeoutMs }),
    close: async () => {
      await studio.close();
      await simulator.app.close();
    },
  };
}

const urlOf = (app: { server: { address(): unknown } }) => `http://127.0.0.1:${(app.server.address() as AddressInfo).port}`;
export const SIMULATED_CLI = [process.execPath, join(import.meta.dirname, '..', '..', 'stripe-simulator', 'src', 'cli.ts')];
/** Starts and never says that it is ready. No test may start the real CLI. */
const SILENT_CLI = [process.execPath, '-e', 'setInterval(() => {}, 1000)'];

export async function until(condition: () => boolean, timeoutMs = 5000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (!condition()) {
    if (Date.now() > deadline) throw new Error(`Not true after ${timeoutMs} ms: ${condition}`);
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

export const HEALTHY = 1;
export const BROKEN_500 = 2;
export const LAX_SIGNATURE = 3;
