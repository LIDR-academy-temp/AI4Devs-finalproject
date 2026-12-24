import { join } from 'node:path';

const uiPort = process.env.UI_PORT ?? 5173;
const root = join(import.meta.dirname, '..', '..');

/** Set by "npm run demo" and by the browser tests. The key is sent there, so it must be this machine. */
const simulatedStripe = process.env.STUDIO_SIMULATED_STRIPE;
if (simulatedStripe !== undefined && !/^http:\/\/127\.0\.0\.1:\d+$/.test(simulatedStripe)) {
  throw new Error('STUDIO_SIMULATED_STRIPE must look like http://127.0.0.1:4242');
}

export const config = {
  host: '127.0.0.1',
  port: Number(process.env.PORT ?? 3001),
  dataDir: process.env.STUDIO_DATA_DIR ?? join(root, 'data'),
  /** Pages allowed to call the API. */
  uiOrigins: [`http://localhost:${uiPort}`, `http://127.0.0.1:${uiPort}`],
  simulatedStripe,
  /** How to start the Stripe CLI. */
  stripeCli: simulatedStripe === undefined ? ['stripe'] : [process.execPath, join(root, 'stripe-simulator', 'src', 'cli.ts')],
  demoReceiverUrl: `http://localhost:${process.env.DEMO_PORT ?? 4200}`,
};

export const paths = {
  database: join(config.dataDir, 'studio.sqlite'),
  secrets: join(config.dataDir, 'secrets.json'),
  /** Shared with the demo receiver, which is a separate process. */
  demoSecret: join(config.dataDir, 'demo-receiver.secret'),
  migrations: join(root, 'backend', 'migrations'),
  scenarios: join(root, 'backend', 'seeds', 'scenarios'),
  fixtures: join(root, 'backend', 'seeds', 'fixtures'),
};
