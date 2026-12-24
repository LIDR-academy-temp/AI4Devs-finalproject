import { execFileSync } from 'node:child_process';
import { afterEach, describe, expect, it } from 'vitest';
import { buildSimulator } from '../../stripe-simulator/src/simulator.ts';
import { listenerSupervisor, type SupervisorOptions } from '../src/stripe/listener.ts';
import { SIMULATED_CLI, until } from './support.ts';

const cleanups: (() => unknown)[] = [];
afterEach(async () => { for (const clean of cleanups.splice(0).reverse()) await clean(); });

const target = (apiKey = 'sk_test_abc') => ({ platformId: 1, apiKey, events: ['invoice.paid', 'charge.refunded'] });

function supervise(options: Partial<SupervisorOptions>) {
  const secrets: string[] = [];
  const supervisor = listenerSupervisor({
    command: SIMULATED_CLI, forwardUrl: (id) => `http://127.0.0.1:9/ingest/stripe/${id}`, onSecret: (_id, secret) => secrets.push(secret), retryMs: [20, 20, 20], ...options,
  });
  cleanups.push(() => supervisor.stopAll());
  return { supervisor, secrets, state: () => supervisor.get(1).state };
}

async function withSimulator() {
  const { app } = buildSimulator();
  const url = await app.listen({ host: '127.0.0.1', port: 0 });
  cleanups.push(() => app.close());
  return supervise({ env: { STUDIO_SIMULATED_STRIPE: url } });
}
/** A CLI that runs this code instead. */
const script = (code: string) => ({ command: [process.execPath, '-e', code] });

describe('listener supervisor, with a real process', () => {
  it('becomes ready and hands over the secret, which no log shows', async () => {
    const { supervisor, secrets, state } = await withSimulator();
    expect([state(), supervisor.start(target()).state]).toEqual(['stopped', 'starting']);
    await until(() => state() === 'ready');
    expect(secrets).toEqual([expect.stringMatching(/^whsec_\w{64}$/)]);
    expect(supervisor.get(1).logs.join('\n')).toContain('Your webhook signing secret is whsec_***');
  });

  it('passes events and address as arguments, and the key only in the environment', async () => {
    const { supervisor } = supervise(script('console.log(JSON.stringify([process.argv.slice(1), process.env.STRIPE_API_KEY])); setInterval(() => {}, 1000)'));
    supervisor.start(target('sk_test_topsecret'));
    await until(() => supervisor.get(1).logs.length > 0);
    const { logs, pid } = supervisor.get(1);
    expect(JSON.parse(logs[0]!)).toEqual([['listen', '--events', 'invoice.paid,charge.refunded', '--forward-to', 'http://127.0.0.1:9/ingest/stripe/1'], 'sk_test_***']);
    expect(execFileSync('ps', ['-o', 'args=', '-p', String(pid)], { encoding: 'utf8' })).not.toContain('topsecret');
  });

  it('starts again by itself if somebody kills the CLI', async () => {
    const { supervisor, state } = await withSimulator();
    supervisor.start(target());
    await until(() => state() === 'ready');
    const { pid } = supervisor.get(1);
    process.kill(pid!);
    await until(() => state() === 'starting', 2000);
    await until(() => state() === 'ready');
    expect(supervisor.get(1).pid).not.toBe(pid);
  });

  it('gives up after three retries, and shows the last line of the CLI', async () => {
    const { supervisor, state } = supervise(script('console.error("no network"); process.exit(1)'));
    supervisor.start(target());
    await until(() => state() === 'failed');
    expect(supervisor.get(1)).toMatchObject({ lastError: 'no network', pid: null, logs: Array(4).fill('no network') });
  });

  it('does not retry a key that Stripe rejects', async () => {
    const { supervisor, state } = await withSimulator();
    supervisor.start(target('sk_test_rejected'));
    await until(() => state() === 'failed');
    expect(supervisor.get(1).logs.filter((line) => line.includes('authenticating'))).toHaveLength(1);
    expect(supervisor.get(1).lastError).toContain('rejected the key');
  });

  it('understands the errors of the real CLI, copied from version 1.57', async () => {
    const fatal = (text: string) => script(`console.error(${JSON.stringify(text)}); process.exit(1)`);
    const wrongKey = 'time="Thu, 24 Dec 2026 12:31:06 -05" level=fatal msg="Error while authenticating with Stripe: Authorization failed, status=401, body={\n  "error": {}\n}\n"';
    const first = supervise(fatal(wrongKey));
    first.supervisor.start(target());
    await until(() => first.state() === 'failed');
    expect(first.supervisor.get(1).lastError).toContain('rejected the key');

    const second = supervise(fatal('time="x" level=fatal msg="session expired, terminating"\ntrailing line'));
    second.supervisor.start(target());
    await until(() => second.state() === 'failed');
    expect(second.supervisor.get(1).lastError).toBe('session expired, terminating');
  });

  it('explains that the CLI is not installed', async () => {
    const { supervisor, state } = supervise({ command: ['stripe-that-does-not-exist'] });
    supervisor.start(target());
    await until(() => state() === 'failed');
    expect(supervisor.get(1).lastError).toContain('not installed');
  });

  it('stop ends the process and does not start it again', async () => {
    const { supervisor, state } = await withSimulator();
    supervisor.start(target());
    await until(() => state() === 'ready');
    const pid = supervisor.get(1).pid!;
    expect(supervisor.stop(1).state).toBe('stopped');
    await until(() => { try { process.kill(pid, 0); return false; } catch { return true; } });
    expect(state()).toBe('stopped');
  });
});
