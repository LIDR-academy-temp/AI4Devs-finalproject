import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import Stripe from 'stripe';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { HEALTHY, SECRET, startStudio } from './support.ts';

let studio: Awaited<ReturnType<typeof startStudio>>;
beforeAll(async () => void (studio = await startStudio()));
afterAll(() => studio.close());

describe('platforms', () => {
  const valid = () => ({ name: `P${Math.random()}`, receiverUrl: `${studio.base}/healthy` });

  it('never returns the secrets', async () => {
    const created = await studio.call('POST', '/api/platforms', { ...valid(), apiKey: 'sk_test_abcd9876', secretSource: 'manual', signingSecret: 'whsec_private' });
    expect([created.status, created.body.keyLast4]).toEqual([201, '9876']);
    const all = created.text + (await studio.call('GET', '/api/platforms')).text;
    expect(all).not.toMatch(/sk_test_|whsec_/);
    expect(JSON.stringify(studio.db.prepare('SELECT * FROM platforms').all())).not.toMatch(/sk_test_|whsec_/);
  });
  it.each([
    ['a live key', { apiKey: 'sk_live_abc' }], ['a remote host not confirmed', { receiverUrl: 'https://example.com/x' }],
    ['manual without a secret', { secretSource: 'manual' }], ['an unknown field', { typo: 1 }], ['an empty name', { name: ' ' }],
  ])('rejects %s and stores nothing', async (_case, extra) => {
    const before = (await studio.call('GET', '/api/platforms')).body.length;
    const response = await studio.call('POST', '/api/platforms', { ...valid(), ...extra });
    expect([response.status, response.body.code]).toEqual([422, 'VALIDATION_ERROR']);
    expect(response.text).not.toContain('sk_live_abc');
    expect((await studio.call('GET', '/api/platforms')).body).toHaveLength(before);
  });
  it('rejects a repeated name', async () => {
    expect((await studio.call('POST', '/api/platforms', { ...valid(), name: 'Demo: healthy' })).status).toBe(409);
  });
  it('archives without deleting', async () => {
    const { body } = await studio.call('POST', '/api/platforms', valid());
    await studio.call('PATCH', `/api/platforms/${body.id}`, { archived: true });
    expect((await studio.call('GET', '/api/platforms')).body.some((p: { id: number }) => p.id === body.id)).toBe(false);
  });
  it('the preflight only checks what the scenario needs', async () => {
    const fixture = await studio.call('GET', `/api/platforms/${HEALTHY}/preflight?scenarioId=sec-valid`);
    expect(fixture.body).toEqual({ ready: true, checks: [{ name: 'receiver', ok: true }] });
    const sandbox = await studio.call('GET', `/api/platforms/${HEALTHY}/preflight?scenarioId=pos-card`);
    expect(sandbox.body.checks.map((c: { name: string; ok: boolean }) => [c.name, c.ok])).toEqual([['key', false], ['listener', false], ['events', true], ['receiver', true]]);
  });
  it('the listener needs a key and at least one event', async () => {
    const start = (id: number) => studio.call('POST', `/api/platforms/${id}/listener`, { action: 'start' });
    expect((await start(HEALTHY)).body).toMatchObject({ code: 'CONFLICT', message: expect.stringContaining('key') });
    const { body } = await studio.call('POST', '/api/platforms', { ...valid(), apiKey: 'sk_test_abc' });
    expect((await start(body.id)).body).toMatchObject({ code: 'CONFLICT', message: expect.stringContaining('event') });
  });
});

describe('runs', () => {
  it.each([
    [{ platformId: HEALTHY }, 422], [{ platformId: HEALTHY, scenarioId: 'sec-valid', category: 'security' }, 422],
    [{ platformId: HEALTHY, category: 'security', overrides: { data: {} } }, 422], [{ platformId: 999, scenarioId: 'sec-valid' }, 404],
    [{ platformId: HEALTHY, scenarioId: 'nope' }, 404], [{ platformId: HEALTHY, scenarioId: 'sec-valid', overrides: { data: { amount: -1 } } }, 422],
    [{ platformId: HEALTHY, scenarioId: 'sec-valid', overrides: { data: { typo: 1 } } }, 422],
    [{ platformId: HEALTHY, scenarioId: 'sec-valid', overrides: { clock: { advanceDays: 3 } } }, 422],
  ])('%j answers %i', async (body, status) => expect((await studio.call('POST', '/api/runs', body)).status).toBe(status));

  it('filters, pages and counts the same set', async () => {
    await studio.run({ platformId: HEALTHY, category: 'security' });
    const first = (await studio.call('GET', '/api/runs?category=security&status=passed&limit=3')).body;
    const second = (await studio.call('GET', `/api/runs?category=security&status=passed&limit=3&cursor=${first.nextCursor}`)).body;
    expect([first.items.length, second.items.length, second.nextCursor]).toEqual([3, 2, null]);
    expect(first.stats).toMatchObject({ total: 5, passed: 5, failed: 0, error: 0 });
    expect((await studio.call('GET', `/api/scenarios?platformId=${HEALTHY}&category=security`)).body.every((s: { lastRun: object }) => s.lastRun)).toBe(true);
  });
});

describe('resend', () => {
  it('sends the same event with a new signature and keeps the verdict', async () => {
    const [run] = await studio.run({ platformId: HEALTHY, scenarioId: 'sec-invalid' });
    const resent = await studio.call('POST', `/api/events/${run.deliveries[0].eventId}/deliveries`);
    expect(resent.body).toMatchObject({ attempt: 2, signatureMode: 'valid', responseStatus: 200 });
    const after = (await studio.call('GET', `/api/runs/${run.id}`)).body;
    expect(after).toEqual(run);
    const { items } = (await studio.call('GET', `/api/events?runId=${run.id}`)).body;
    expect(items[0].deliveries).toHaveLength(2);
  });
});

describe('ingest', () => {
  beforeAll(() => studio.secrets.set(HEALTHY, { listenerSecret: SECRET }));
  const payload = JSON.stringify({ id: 'evt_cli1', object: 'event', type: 'invoice.paid', data: { object: { client_secret: 'pi_1_secret_2' } } });
  const send = (signature: string) =>
    studio.app.inject({ method: 'POST', url: `/ingest/stripe/${HEALTHY}`, payload, headers: { 'content-type': 'application/json', 'stripe-signature': signature } });
  const sign = (secret: string) => Stripe.webhooks.generateTestHeaderString({ payload, secret });

  it('stores a repeated event once and counts it twice, unassigned and not delivered', async () => {
    expect((await send(sign(SECRET))).statusCode).toBe(200);
    expect((await send(sign(SECRET))).statusCode).toBe(200);
    const { body, text } = await studio.call('GET', '/api/events?unassigned=true');
    expect(body.items).toHaveLength(1);
    expect(body.items[0]).toMatchObject({ stripeEventId: 'evt_cli1', timesReceived: 2, runId: null, deliveries: [], signatureValid: true });
    expect(text).not.toContain('pi_1_secret_2');
  });
  it('keeps a forged event as rejected, and it cannot be resent', async () => {
    expect((await send(sign('whsec_other'))).statusCode).toBe(400);
    const rejected = (await studio.call('GET', '/api/events')).body.items.find((e: { signatureValid: boolean }) => !e.signatureValid);
    expect((await studio.call('POST', `/api/events/${rejected.id}/deliveries`)).status).toBe(409);
  });
});

describe('evidence', () => {
  it('hides secrets that the receiver sends back', async () => {
    const leaky = createServer((_req, res) => res.setHeader('x-echo', 'sk_test_leaked123').end(`{"s":"${SECRET}","k":"rk_test_leaked123","x":"\`\`\`"}`));
    await new Promise<void>((resolve) => leaky.listen(0, '127.0.0.1', resolve));
    const receiverUrl = `http://127.0.0.1:${(leaky.address() as AddressInfo).port}/`;
    const platform = await studio.call('POST', '/api/platforms', { name: 'Leaky', receiverUrl, secretSource: 'manual', signingSecret: SECRET });
    const [run] = await studio.run({ platformId: platform.body.id, scenarioId: 'sec-valid' });
    await new Promise((resolve) => leaky.close(resolve));
    const texts = [JSON.stringify(run), JSON.stringify(studio.db.prepare('SELECT * FROM deliveries').all())];
    for (const format of ['md', 'json']) texts.push((await studio.app.inject(`/api/evidence?format=${format}&runId=${run.id}`)).body);
    expect(run.deliveries[0].responseBody).toContain('whsec_***');
    expect(texts.join('\n')).not.toMatch(/leaked123|whsec_testonly/);
    expect(texts[2]).toContain('\n````\n{"s":'); // the fence is longer than the backticks in the response
  });
  it('Markdown and JSON hold checks, headers, payload and response', async () => {
    const created = await studio.call('POST', '/api/runs', { platformId: HEALTHY, category: 'security' });
    const url = `/api/evidence?batchId=${created.body.batchId}`;
    await studio.context.runner.idle();
    const md = await studio.app.inject(`${url}&format=md`);
    expect(md.headers['content-disposition']).toMatch(/^attachment; filename="webhook-evidence-\d{4}-\d\d-\d\d\.md"$/);
    for (const text of ['5 runs · 5 passed', 'Forged signature', '| response_status | 4xx | 400 | PASS |', 'Stripe-Signature: t=', '"type": "payment_intent.succeeded"', 'Known limit:']) {
      expect(md.body).toContain(text);
    }
    const json = await studio.app.inject(`${url}&format=json`);
    expect(json.json().summary).toEqual({ total: 5, passed: 5, failed: 0, error: 0 });
    expect(md.body + json.body).not.toMatch(/sk_test_|rk_test_|whsec_/);
  });
  it.each([['format=md', 422], ['format=pdf&runId=1', 422], ['format=md&runId=99999', 404], ['format=md&batchId=nope', 404]])(
    '%s answers %i', async (query, status) => expect((await studio.call('GET', `/api/evidence?${query}`)).status).toBe(status));
});

describe('local only', () => {
  it.each([
    [{ host: 'evil.example' }, 403], [{ host: '127.0.0.1:3001', origin: 'https://evil.example' }, 403], [{ host: '127.0.0.1:3001', origin: 'null' }, 403],
    [{ host: '127.0.0.1:3001', origin: 'http://localhost:5173' }, 200], [{ host: 'localhost:3001' }, 200],
  ])('%j answers %i', async (headers, status) =>
    expect((await studio.app.inject({ url: '/api/platforms', headers })).statusCode).toBe(status));
});
