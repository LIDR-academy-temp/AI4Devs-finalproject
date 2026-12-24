import { spawn, type ChildProcess } from 'node:child_process';
import { createInterface } from 'node:readline';
import { stripVTControlCharacters } from 'node:util';
import { redact } from '../evidence/redact.ts';

export interface Listener {
  state: 'stopped' | 'starting' | 'ready' | 'failed';
  pid: number | null;
  lastError: string | null;
  logs: string[];
}

export interface ListenerTarget {
  platformId: number;
  apiKey: string;
  events: string[];
}

export interface ListenerSupervisor {
  get(platformId: number): Listener;
  /** Starts the listener, or replaces the one that is running. */
  start(target: ListenerTarget): Listener;
  stop(platformId: number): Listener;
  stopAll(): void;
}

export interface SupervisorOptions {
  /** Program and first arguments: ['stripe'], or the simulated CLI. */
  command: string[];
  /** Where the CLI must forward the events of a platform. */
  forwardUrl: (platformId: number) => string;
  /** The CLI tells its signing secret when it is ready. It is stored, never logged. */
  onSecret: (platformId: number, secret: string) => void;
  /** Added to the environment of the CLI. */
  env?: Record<string, string>;
  /** Wait before each automatic retry. After the last one the state is "failed". */
  retryMs?: number[];
}

interface Entry extends Listener {
  target: ListenerTarget;
  child: ChildProcess | null;
  retries: number;
  timer?: NodeJS.Timeout;
}

const MAX_LOG_LINES = 200;
/** A listener that lasted this long was healthy, so its next failure starts counting from zero. */
const STABLE_MS = 30_000;
const STOPPED: Listener = { state: 'stopped', pid: null, lastError: null, logs: [] };

/** Starts and watches one `stripe listen` per platform. */
export function listenerSupervisor({ command, forwardUrl, onSecret, env = {}, retryMs = [1000, 2000, 4000] }: SupervisorOptions): ListenerSupervisor {
  const entries = new Map<number, Entry>();
  const view = ({ state, pid, lastError, logs }: Listener): Listener => ({ state, pid, lastError, logs: [...logs] });

  function launch(entry: Entry): void {
    const { target } = entry;
    const [program, ...args] = command as [string, ...string[]];
    const startedAt = Date.now();
    // An argument list and no shell. The key travels in the environment, so the process list does not show it.
    const child = spawn(program, [...args, 'listen', '--events', target.events.join(','), '--forward-to', forwardUrl(target.platformId)], {
      env: { ...process.env, ...env, STRIPE_API_KEY: target.apiKey, STRIPE_NO_AUTO_UPDATE: '1' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    Object.assign(entry, { child, state: 'starting', pid: child.pid ?? null });
    const current = () => entry.child === child;
    let rejected = false;
    let fatal: string | undefined;

    const read = (raw: string) => {
      if (!current()) return;
      const line = stripVTControlCharacters(raw).trim();
      if (!line) return;
      entry.logs.push(redact(line));
      entry.logs.splice(0, entry.logs.length - MAX_LOG_LINES);
      const secret = /Ready!.*\b(whsec_\w+)/.exec(line)?.[1];
      if (secret) {
        onSecret(target.platformId, secret);
        Object.assign(entry, { state: 'ready', lastError: null });
      }
      if (/authenticating with Stripe/i.test(line)) rejected = true;
      // The CLI writes its errors as level=fatal msg="...", sometimes over several lines.
      fatal = /level=fatal msg="([^"]+)/.exec(line)?.[1] ?? fatal;
    };
    for (const stream of [child.stdout, child.stderr]) createInterface({ input: stream }).on('line', read);

    child.once('error', (error: NodeJS.ErrnoException) => {
      if (!current()) return;
      const missing = error.code === 'ENOENT';
      fail(entry, missing ? 'The Stripe CLI is not installed. See https://docs.stripe.com/stripe-cli/install' : redact(error.message));
    });
    // "close" and not "exit": the last lines of the output have been read.
    child.once('close', (code) => {
      if (!current()) return;
      const reason = (rejected && 'Stripe rejected the key of the platform: it is wrong or it was revoked') || fatal || entry.logs.at(-1) || `The Stripe CLI ended with code ${code}`;
      if (Date.now() - startedAt > STABLE_MS) entry.retries = 0;
      const wait = retryMs[entry.retries++];
      // Trying again with a key that Stripe rejects cannot work.
      if (rejected || wait === undefined) return fail(entry, reason);
      Object.assign(entry, { state: 'starting', child: null, pid: null, lastError: reason });
      entry.timer = setTimeout(() => launch(entry), wait);
    });
  }

  const fail = (entry: Entry, lastError: string) => void Object.assign(entry, { state: 'failed', child: null, pid: null, lastError });

  function stop(platformId: number): Listener {
    const entry = entries.get(platformId);
    if (!entry) return STOPPED;
    const { child } = entry;
    clearTimeout(entry.timer);
    Object.assign(entry, { state: 'stopped', child: null, pid: null, lastError: null });
    child?.kill('SIGTERM');
    return view(entry);
  }

  return {
    get: (platformId) => view(entries.get(platformId) ?? STOPPED),
    start(target) {
      stop(target.platformId);
      const entry: Entry = { ...STOPPED, logs: [], target, child: null, retries: 0 };
      entries.set(target.platformId, entry);
      launch(entry);
      return view(entry);
    },
    stop,
    stopAll: () => [...entries.keys()].forEach(stop),
  };
}
