import { describe, expect, it } from 'vitest';
import { evaluate } from '../src/checker/evaluate.ts';
import { Expectation, type NetworkError, type Observation } from '../src/checker/schema.ts';

const delivery = (seq: number, responseStatus: number | null, latencyMs = 20, networkError: NetworkError | null = null) =>
  ({ seq, responseStatus, latencyMs, networkError });
const paid = { type: 'invoice.paid', object: { amount_paid: 4900, coupon: null, lines: { data: [{ id: 'il_1' }] } } };
const obs = (deliveries: Observation['deliveries'], events: Observation['events'] = [paid]): Observation => ({ events, deliveries });
const status = (...anyOf: unknown[]) => Expectation.parse({ type: 'response_status', anyOf });

describe('evaluate: case table', () => {
  const cases: [string, unknown[], Observation, 'passed' | 'failed' | 'error', string | null][] = [
    // response_status
    ['200 satisfies 2xx', [status('2xx')], obs([delivery(1, 200)]), 'passed', null],
    ['204 satisfies 2xx', [status('2xx')], obs([delivery(1, 204)]), 'passed', null],
    ['302 does not satisfy 2xx', [status('2xx')], obs([delivery(1, 302)]), 'failed', null],
    ['200 does not satisfy 4xx', [status('4xx')], obs([delivery(1, 200)]), 'failed', null],
    ['403 satisfies 4xx', [status('4xx')], obs([delivery(1, 403)]), 'passed', null],
    ['exact list matches', [status(400, 401)], obs([delivery(1, 401)]), 'passed', null],
    ['exact list does not match', [status(400, 401)], obs([delivery(1, 403)]), 'failed', null],
    ['only the second copy fails', [status('2xx')], obs([delivery(1, 200), delivery(2, 500)]), 'failed', null],
    ['one delivery selected', [Expectation.parse({ type: 'response_status', delivery: 1, anyOf: ['2xx'] })], obs([delivery(1, 200), delivery(2, 500)]), 'passed', null],
    ['selected delivery never sent', [Expectation.parse({ type: 'response_status', delivery: 3, anyOf: ['2xx'] })], obs([delivery(1, 200)]), 'error', 'SETUP_MISMATCH'],
    // response_time
    ['exactly at the limit', [{ type: 'response_time', maxMs: 100 }], obs([delivery(1, 200, 100)]), 'passed', null],
    ['one copy over the limit', [{ type: 'response_time', maxMs: 100 }], obs([delivery(1, 200, 20), delivery(2, 200, 101)]), 'failed', null],
    // network
    ['timeout is the receiver', [status('2xx')], obs([delivery(1, null, 10000, 'timeout')]), 'failed', null],
    ['timeout never satisfies 5xx', [status('5xx')], obs([delivery(1, null, 10000, 'timeout')]), 'failed', null],
    ['refused is the setup', [status('2xx')], obs([delivery(1, null, 1, 'refused')]), 'error', 'RECEIVER_UNREACHABLE'],
    ['dns is the setup', [status('2xx')], obs([delivery(1, null, 1, 'dns')]), 'error', 'RECEIVER_UNREACHABLE'],
    ['refused wins over a bad status', [status('2xx')], obs([delivery(1, 500), delivery(2, null, 1, 'refused')]), 'error', 'RECEIVER_UNREACHABLE'],
    // event_received
    ['event received', [{ type: 'event_received', eventType: 'invoice.paid', count: 1 }], obs([delivery(1, 200)]), 'passed', null],
    ['event missing', [{ type: 'event_received', eventType: 'charge.refunded', count: 1 }], obs([delivery(1, 200)]), 'error', 'SETUP_MISMATCH'],
    ['fewer events than expected', [{ type: 'event_received', eventType: 'invoice.paid', count: 2 }], obs([delivery(1, 200)]), 'error', 'SETUP_MISMATCH'],
    // event_field
    ['field matches', [{ type: 'event_field', eventType: 'invoice.paid', path: 'amount_paid', equals: 4900 }], obs([delivery(1, 200)]), 'passed', null],
    ['path through an array', [{ type: 'event_field', eventType: 'invoice.paid', path: 'lines.data.0.id', equals: 'il_1' }], obs([delivery(1, 200)]), 'passed', null],
    ['null matches null', [{ type: 'event_field', eventType: 'invoice.paid', path: 'coupon', equals: null }], obs([delivery(1, 200)]), 'passed', null],
    ['missing path is not null', [{ type: 'event_field', eventType: 'invoice.paid', path: 'nope.deep', equals: null }], obs([delivery(1, 200)]), 'error', 'SETUP_MISMATCH'],
    ['number and text differ', [{ type: 'event_field', eventType: 'invoice.paid', path: 'amount_paid', equals: '4900' }], obs([delivery(1, 200)]), 'error', 'SETUP_MISMATCH'],
    // precedence and empty observations
    ['setup wins over receiver', [status('2xx'), { type: 'event_received', eventType: 'charge.refunded', count: 1 }], obs([delivery(1, 500)]), 'error', 'SETUP_MISMATCH'],
    ['no deliveries', [status('2xx')], obs([]), 'error', 'SETUP_MISMATCH'],
    ['no deliveries, only setup expectations', [{ type: 'event_received', eventType: 'invoice.paid', count: 1 }], obs([]), 'error', 'SETUP_MISMATCH'],
    ['nothing at all', [], obs([], []), 'error', 'SETUP_MISMATCH'],
  ];

  it.each(cases)('%s', (_name, expectations, observation, verdict, errorCode) => {
    const result = evaluate(expectations as Expectation[], observation);
    expect([result.verdict, result.errorCode]).toEqual([verdict, errorCode]);
    expect(result.checks).toHaveLength(expectations.length);
  });

  it('writes texts a person can read', () => {
    const { checks } = evaluate(
      [status('4xx'), { type: 'response_time', maxMs: 5000 }],
      obs([delivery(1, 200, 41), delivery(2, null, 10000, 'timeout')]),
    );
    expect(checks.map((c) => [c.expected, c.actual])).toEqual([['4xx', '200, timeout'], ['≤ 5000 ms', 'timeout']]);
  });
});

describe('Expectation schema', () => {
  it.each([
    { type: 'response_status', anyOf: [] },
    { type: 'response_status', anyOf: ['9xx'] },
    { type: 'response_status', anyOf: [99] },
    { type: 'response_time', maxMs: 0 },
    { type: 'unknown' },
    { type: 'response_time', maxMs: 10, typo: true },
  ])('rejects %j', (value) => expect(Expectation.safeParse(value).success).toBe(false));
});
