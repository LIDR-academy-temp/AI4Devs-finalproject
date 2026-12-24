import { connect } from 'node:net';
import type { Platform } from '../db/platforms.ts';
import { deliverySecret, type PlatformSecrets } from '../db/secretStore.ts';
import type { RunErrorCode } from '../domain/errors.ts';
import { eventTypes, type ScenarioDefinition } from '../domain/scenario.ts';
import type { Listener } from '../stripe/listener.ts';

export interface PreflightCheck {
  name: 'key' | 'listener' | 'receiver' | 'events';
  ok: boolean;
  errorCode?: RunErrorCode;
  hint?: string;
}

export type Reach = (url: string) => Promise<boolean>;

/**
 * Checks only what the scenario needs: a fixture needs a receiver and a signing secret,
 * a real Stripe event also needs a key, a listener and its types subscribed.
 * Without a scenario it checks everything.
 */
export async function preflight(
  platform: Platform,
  secrets: PlatformSecrets,
  listener: Listener,
  reach: Reach,
  definition?: ScenarioDefinition,
): Promise<{ ready: boolean; checks: PreflightCheck[] }> {
  const checks: PreflightCheck[] = [];
  const add = (name: PreflightCheck['name'], ok: boolean, errorCode: RunErrorCode, hint: string) =>
    checks.push(ok ? { name, ok } : { name, ok, errorCode, hint });

  if (definition?.source.type !== 'fixture') {
    add('key', secrets.apiKey !== undefined, 'INVALID_KEY', 'Add a Stripe test key (sk_test_ or rk_test_) to the platform');
    add('listener', listener.state === 'ready', 'LISTENER_NOT_READY', listener.lastError ?? 'Start the listener in the platform panel');
    const needed = (definition ? eventTypes(definition) : []).filter((type) => !platform.subscribedEvents.includes(type));
    const subscribed = definition ? needed.length === 0 : platform.subscribedEvents.length > 0;
    add('events', subscribed, 'EVENT_NOT_SUBSCRIBED', `Subscribe the platform to ${needed.join(', ') || 'at least one event'}`);
  }
  if (deliverySecret(platform, secrets) === undefined && listener.state !== 'ready' && !checks.some((c) => c.name === 'listener')) {
    add('listener', false, 'LISTENER_NOT_READY', 'There is no signing secret yet: start the listener, or edit the platform and type the whsec_ value your receiver uses');
  }
  add('receiver', await reach(platform.receiverUrl), 'RECEIVER_UNREACHABLE', `Nothing is listening at ${platform.receiverUrl}: start the receiver or fix the URL`);

  return { ready: checks.every((c) => c.ok), checks };
}

/** Opens a TCP connection and closes it. No HTTP request, so the receiver has no side effects. */
export const tcpReach: Reach = (value) => {
  const url = new URL(value);
  const port = Number(url.port) || (url.protocol === 'https:' ? 443 : 80);
  return new Promise((resolve) => {
    const socket = connect({ host: url.hostname.replace(/^\[|\]$/g, ''), port });
    const finish = (ok: boolean) => {
      socket.destroy();
      resolve(ok);
    };
    socket.setTimeout(2000, () => finish(false));
    socket.once('connect', () => finish(true));
    socket.once('error', () => finish(false));
  });
};
