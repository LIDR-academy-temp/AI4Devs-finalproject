import { defineConfig } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Own ports and an empty data folder: the tests never touch your development data.
process.env.E2E_DATA_DIR ??= mkdtempSync(join(tmpdir(), 'studio-e2e-'));
const env = { STUDIO_DATA_DIR: process.env.E2E_DATA_DIR, PORT: '3101', UI_PORT: '5183', DEMO_PORT: '4300', SIMULATOR_PORT: '4342', STUDIO_SIMULATED_STRIPE: 'http://127.0.0.1:4342' };

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: 'http://localhost:5183', channel: 'chrome', permissions: ['clipboard-read', 'clipboard-write'], trace: 'retain-on-failure' },
  webServer: [
    {
      command: 'npm run db:seed && (npm start -w demo-receiver & npm start -w stripe-simulator & exec npm start -w backend)',
      cwd: '..', env, url: 'http://127.0.0.1:3101/api/platforms', gracefulShutdown: { signal: 'SIGTERM', timeout: 2000 },
    },
    {
      // The built UI, so it can run next to your own "npm run dev".
      command: 'npx vite build --outDir "$STUDIO_DATA_DIR/ui" && npx vite preview --outDir "$STUDIO_DATA_DIR/ui" --port 5183 --strictPort',
      env, url: 'http://localhost:5183',
    },
  ],
});
