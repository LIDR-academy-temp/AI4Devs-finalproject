import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildReceiver } from './receiver.ts';

const dataDir = process.env.STUDIO_DATA_DIR ?? join(import.meta.dirname, '..', '..', 'data');
const secretFile = join(dataDir, 'demo-receiver.secret');
if (!existsSync(secretFile)) {
  console.error('The demo receiver has no signing secret yet. Run: npm run db:seed');
  process.exit(1);
}
/**
 * Its own secret, and the ones saved in the app. A tester sets up a real receiver with the secret
 * of the platform; this one does it by itself. A forged signature uses none of them.
 */
function secrets(): string[] {
  const own = readFileSync(secretFile, 'utf8').trim();
  const file = join(dataDir, 'secrets.json');
  const saved: Record<string, { signingSecret?: string; listenerSecret?: string }> = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  const all = [own, ...Object.values(saved).flatMap((s) => [s.signingSecret, s.listenerSecret])];
  return [...new Set(all.filter((secret) => secret !== undefined))];
}

const port = Number(process.env.DEMO_PORT ?? 4200);
await buildReceiver(secrets).listen({ host: '127.0.0.1', port });
console.log(`Demo receiver ready on http://127.0.0.1:${port}/webhooks/{healthy,broken_500,lax_signature}`);
