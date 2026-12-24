import { spawnSync, spawn } from 'node:child_process';
import { join } from 'node:path';

/**
 * Starts everything against the simulated Stripe, so all 24 scenarios can be tried without an account.
 * It has its own data folder: simulated evidence never mixes with the real one.
 */
const root = join(import.meta.dirname, '..');
const SIMULATOR_PORT = process.env.SIMULATOR_PORT ?? '4242';
const env = {
  ...process.env,
  SIMULATOR_PORT,
  STUDIO_SIMULATED_STRIPE: `http://127.0.0.1:${SIMULATOR_PORT}`,
  STUDIO_DATA_DIR: join(root, 'data', 'demo'),
};
const options = { cwd: root, env, stdio: 'inherit', shell: process.platform === 'win32' } as const;

const { status } = spawnSync('npm', ['run', 'db:seed'], options);
if (status !== 0) process.exit(status ?? 1);
const servers = ['npm start -w stripe-simulator', 'npm run dev -w backend', 'npm run dev -w frontend', 'npm run dev -w demo-receiver'];
spawn('npx', ['concurrently', '-k', '-n', 'stripe,api,ui,demo', ...servers.map((command) => (options.shell ? `"${command}"` : command))], options)
  .once('exit', (code) => process.exit(code ?? 0));
