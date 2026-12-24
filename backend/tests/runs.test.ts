import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.ts';
import { httpPost } from '../src/delivery/httpClient.ts';
import { BROKEN_500, fixtures, HEALTHY, LAX_SIGNATURE, scenarios, startStudio } from './support.ts';

let studio: Awaited<ReturnType<typeof startStudio>>;
beforeEach(async () => void (studio = await startStudio()));
afterEach(() => studio.close());

type Run = { scenarioId: string; status: string; errorCode: string | null; checks: { name: string; expected: string; actual: string }[]; deliveries: { eventId: number; eventType: string; attempt: number; seq: number }[] };
const verdicts = (runs: Run[]) => Object.fromEntries(runs.map((r) => [r.scenarioId, r.status]));

/** A platform whose receiver is the given handler. */
async function platformWith(handler: Parameters<typeof createServer>[1]) {
  const server = createServer(handler).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/hook`;
  const { body } = await studio.call('POST', '/api/platforms', { name: url, receiverUrl: url, secretSource: 'manual', signingSecret: 'whsec_testonly' });
  return { id: body.id as number, stop: () => new Promise((resolve) => { server.closeAllConnections(); server.close(resolve); }) };
}

describe('verdicts against the demo receiver', () => {
  it('healthy: the security category passes', async () => {
    expect(verdicts(await studio.run({ platformId: HEALTHY, category: 'security' }))).toEqual({
      'sec-valid': 'passed', 'sec-invalid': 'passed', 'sec-missing': 'passed', 'sec-expired': 'passed', 'sec-unsubscribed': 'passed',
    });
  });
  it('healthy: the reliability category passes', async () => {
    expect(verdicts(await studio.run({ platformId: HEALTHY, category: 'reliability' }))).toEqual({
      'rel-duplicate': 'passed', 'rel-resent': 'passed', 'rel-outoforder': 'passed',
    });
  });
  it('accepts bad signatures: the tool catches it', async () => {
    const runs = await studio.run({ platformId: LAX_SIGNATURE, category: 'security' });
    expect(verdicts(runs)).toEqual({
      'sec-valid': 'passed', 'sec-invalid': 'failed', 'sec-missing': 'failed', 'sec-expired': 'failed', 'sec-unsubscribed': 'passed',
    });
    const forged = runs.find((r: Run) => r.scenarioId === 'sec-invalid');
    expect(forged.checks).toContainEqual({ scope: 'receiver', name: 'response_status', expected: '4xx', actual: '200', passed: false });
  });
  it('always 500: even the control case fails', async () => {
    expect((await studio.run({ platformId: BROKEN_500, scenarioId: 'sec-valid' }))[0].status).toBe('failed');
  });
});

describe('deliveries', () => {
  it('a duplicate is one event with attempts 1 and 2', async () => {
    const [run] = await studio.run({ platformId: HEALTHY, scenarioId: 'rel-duplicate' });
    expect(run.deliveries.map((d: Run['deliveries'][0]) => [d.seq, d.attempt])).toEqual([[1, 1], [2, 2]]);
    expect(new Set(run.deliveries.map((d: Run['deliveries'][0]) => d.eventId)).size).toBe(1);
  });
  it('out of order sends "deleted" before "created"', async () => {
    const [run] = await studio.run({ platformId: HEALTHY, scenarioId: 'rel-outoforder' });
    expect(run.deliveries.map((d: Run['deliveries'][0]) => d.eventType)).toEqual(['customer.subscription.deleted', 'customer.subscription.created']);
  });
  it('the receiver gets byte for byte the stored body, with the test data applied', async () => {
    let received = '';
    const platform = await platformWith((req, res) => { req.setEncoding('utf8').on('data', (c) => (received += c)).on('end', () => res.end('ok')); });
    const [run] = await studio.run({ platformId: platform.id, scenarioId: 'sec-valid', overrides: { data: { amount: 777, metadata: { order: 'ñ-1' } } } });
    await platform.stop();
    expect(run.status).toBe('passed');
    expect(received).toBe(studio.db.prepare('SELECT raw_body FROM stripe_events WHERE run_id = ?').pluck().get(run.id));
    expect(JSON.parse(received).data.object).toMatchObject({ amount: 777, amount_received: 777, metadata: { order: 'ñ-1' } });
  });
  it('sec-unsubscribed picks another type if the platform is subscribed to the first', async () => {
    await studio.call('PATCH', `/api/platforms/${HEALTHY}`, { subscribedEvents: ['account.updated'] });
    const [run] = await studio.run({ platformId: HEALTHY, scenarioId: 'sec-unsubscribed' });
    expect(run.deliveries[0].eventType).toBe('customer.subscription.created');
  });
});

describe('a setup problem is "error", never "failed"', () => {
  const only = async (body: object) => { const [run] = await studio.run(body); return [run.status, run.errorCode]; };

  it('receiver down', async () => {
    await studio.receiver.close();
    expect(await only({ platformId: HEALTHY, scenarioId: 'sec-valid' })).toEqual(['error', 'RECEIVER_UNREACHABLE']);
  });
  it('connection dropped in the middle of the delivery', async () => {
    const platform = await platformWith((req) => void req.socket.destroy());
    expect(await only({ platformId: platform.id, scenarioId: 'sec-valid' })).toEqual(['error', 'RECEIVER_UNREACHABLE']);
    await platform.stop();
  });
  it('no key', async () => expect(await only({ platformId: HEALTHY, scenarioId: 'pos-card' })).toEqual(['error', 'INVALID_KEY']));
  it('listener not ready', async () => {
    await studio.call('PATCH', `/api/platforms/${HEALTHY}`, { apiKey: 'sk_test_abc123' });
    expect(await only({ platformId: HEALTHY, scenarioId: 'pos-card' })).toEqual(['error', 'LISTENER_NOT_READY']);
  });
  it('signing secret still unknown', async () => {
    const { body } = await studio.call('POST', '/api/platforms', { name: 'CLI', receiverUrl: `${studio.base}/healthy` });
    expect(await only({ platformId: body.id, scenarioId: 'sec-valid' })).toEqual(['error', 'LISTENER_NOT_READY']);
  });
  it('subscribed to every candidate of sec-unsubscribed', async () => {
    await studio.call('PATCH', `/api/platforms/${HEALTHY}`, { subscribedEvents: ['account.updated', 'customer.subscription.created', 'charge.succeeded', 'invoice.paid'] });
    expect(await only({ platformId: HEALTHY, scenarioId: 'sec-unsubscribed' })).toEqual(['error', 'SETUP_MISMATCH']);
  });
  it('backend restarted in the middle of a run', async () => {
    const definition = scenarios.find((s) => s.id === 'sec-valid')!;
    const queue = () => studio.context.repositories.runs.create({ batchId: null, platformId: HEALTHY, receiverUrl: 'http://localhost', definition });
    queue();
    queue();
    studio.context.repositories.runs.startNext(HEALTHY);
    buildApp({ db: studio.db, secrets: studio.secrets, fixtures });
    const { body } = await studio.call('GET', '/api/runs');
    expect(body.items.map((r: Run) => r.errorCode)).toEqual(['INTERRUPTED', 'INTERRUPTED']);
    expect(await only({ platformId: HEALTHY, scenarioId: 'sec-valid' })).toEqual(['passed', null]);
  });
});

it('a receiver that does not answer in time is "failed"', async () => {
  await studio.close();
  studio = await startStudio({ post: httpPost(150) });
  const platform = await platformWith(() => {});
  const [run] = await studio.run({ platformId: platform.id, scenarioId: 'sec-valid' });
  await platform.stop();
  expect([run.status, run.checks.at(-1).actual]).toEqual(['failed', 'timeout']);
});

it('answers 202 at once and runs one at a time per platform', async () => {
  let active = 0;
  let most = 0;
  const platform = await platformWith((_req, res) => {
    most = Math.max(most, ++active);
    setTimeout(() => { active--; res.end('ok'); }, 30);
  });
  const { body } = await studio.call('POST', '/api/runs', { platformId: platform.id, category: 'security' });
  expect(body.runs.every((r: Run) => r.status === 'queued')).toBe(true);
  await studio.context.runner.idle();
  await platform.stop();
  expect(most).toBe(1);
});
