import Stripe from 'stripe';
import { describe, expect, it } from 'vitest';
import { signatureHeader } from '../src/delivery/sign.ts';
import { assertReceiverUrl } from '../src/domain/receiverUrl.ts';
import { redact, redactHeaders } from '../src/evidence/redact.ts';
import { assertTestKey } from '../src/stripe/keyGuard.ts';

describe('assertTestKey', () => {
  it.each(['sk_test_abc123', 'rk_test_abc123'])('accepts %s', (key) => expect(() => assertTestKey(key)).not.toThrow());
  it.each(['sk_live_abc123', 'rk_live_abc123', 'pk_test_abc123', 'sk_test_', '', ' sk_test_abc', 'sk_test_abc\nsk_live_x'])(
    'rejects %j', (key) => expect(() => assertTestKey(key)).toThrow());
});

describe('assertReceiverUrl', () => {
  it.each([
    ['http://localhost:4200/x', false], ['http://127.0.0.1/x', false], ['http://[::1]:80/x', false], ['http://shop.localhost/x', false],
    ['https://staging.example.com/x', true],
  ])('accepts %s (allowRemote %s)', (url, remote) => expect(() => assertReceiverUrl(url, remote)).not.toThrow());
  it.each([
    ['https://staging.example.com/x', false], ['http://staging.example.com/x', true], ['ftp://localhost/x', true],
    ['http://user:pass@localhost/x', true], ['http://localhost.example.com/x', false], ['nope', true],
  ])('rejects %s (allowRemote %s)', (url, remote) => expect(() => assertReceiverUrl(url, remote)).toThrow());
});

describe('signatureHeader against the official Stripe verifier', () => {
  const secret = 'whsec_testonly';
  const body = '{\n  "id": "evt_1",  "object": "event", "name": "ñ €"\n}';
  const verify = (header: string) => Stripe.webhooks.constructEvent(body, header, secret);

  it('valid passes', () => expect(verify(signatureHeader('valid', body, secret, new Date())!).id).toBe('evt_1'));
  it('invalid is rejected', () => expect(() => verify(signatureHeader('invalid', body, secret, new Date())!)).toThrow());
  it('expired is rejected only because of its age', () => {
    const header = signatureHeader('expired', body, secret, new Date())!;
    expect(() => verify(header)).toThrow(/tolerance/i);
    expect(Stripe.webhooks.constructEvent(body, header, secret, 3600).id).toBe('evt_1');
  });
  it('missing sends no header', () => expect(signatureHeader('missing', body, secret, new Date())).toBeNull());
});

describe('redact', () => {
  it.each([
    ['key sk_test_51Abc_x end', 'key sk_test_*** end'],
    ['rk_live_abc', 'rk_live_***'],
    ['whsec_a1B2+/=', 'whsec_***'],
    ['"client_secret": "pi_1_secret_2"', '"client_secret": "***"'],
    ['{\\"client_secret\\":\\"other\\"}', '{\\"client_secret\\":\\"***\\"}'],
    ['see pi_1Ab_secret_9z', 'see pi_1Ab_secret_***'],
    ['"client_secret": null', '"client_secret": null'],
  ])('%s', (input, output) => expect(redact(input)).toBe(output));
  it('hides credentials in headers', () =>
    expect(redactHeaders({ Authorization: 'Bearer x', 'X-Echo': 'whsec_abc' })).toEqual({ Authorization: '***', 'X-Echo': 'whsec_***' }));
});
