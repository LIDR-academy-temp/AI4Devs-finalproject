import { createHash } from 'node:crypto';
import { createInterface } from 'node:readline';
import { Readable } from 'node:stream';
import type { ReadableStream } from 'node:stream/web';
import { parseArgs } from 'node:util';
import Stripe from 'stripe';

/**
 * Stands in for `stripe listen --events a,b --forward-to URL`, against the simulator.
 * Same arguments, same environment variable and same "Ready!" line as the real CLI.
 */
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { events: { type: 'string' }, 'forward-to': { type: 'string' } },
});
const { STUDIO_SIMULATED_STRIPE: simulator, STRIPE_API_KEY: key = '' } = process.env;
const { events, 'forward-to': target } = values;

function exit(message: string): never {
  console.error(message);
  process.exit(1);
}
if (positionals[0] !== 'listen' || !simulator || !target) exit('Usage: listen --events a,b --forward-to URL');
if (!events) exit('must specify events to forward using --events, --all-snapshot, or --all-thin');

const response = await fetch(`${simulator}/_simulator/listen?events=${encodeURIComponent(events)}`, { headers: { Authorization: `Bearer ${key}` } }).catch(() => null);
if (!response?.ok || !response.body) exit(`Error while authenticating with Stripe: ${response ? `status=${response.status}` : 'no connection'}`);

// Always the same for a key, like the secret of the real CLI.
const secret = `whsec_${createHash('sha256').update(key).digest('hex')}`;
console.error(`Ready! You are using Stripe API Version [simulated]. Your webhook signing secret is ${secret} (^C to quit)`);

for await (const payload of createInterface({ input: Readable.fromWeb(response.body as ReadableStream) })) {
  const event = JSON.parse(payload) as { id: string; type: string };
  console.log(`--> ${event.type} [${event.id}]`);
  // Not awaited: the real CLI does not hold an event because of the previous one.
  void fetch(target, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Stripe-Signature': Stripe.webhooks.generateTestHeaderString({ payload, secret }) },
    body: payload,
  }).then(
    ({ status }) => console.log(`<-- [${status}] POST ${target} [${event.id}]`),
    () => console.log(`Failed to POST ${target} [${event.id}]`),
  );
}
exit('The connection with the simulator was closed');
