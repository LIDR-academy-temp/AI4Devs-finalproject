import type { Check, Evaluation, Expectation, Observation, StatusMatch } from './schema.ts';

type Delivery = Observation['deliveries'][number];

/**
 * Decides the verdict of a run. Pure: no I/O, no clock, no database.
 * Precedence: setup problem -> "error"; receiver problem -> "failed"; otherwise "passed".
 */
export function evaluate(expectations: Expectation[], observation: Observation): Evaluation {
  const { deliveries } = observation;
  const checks = expectations.map((expectation) => check(expectation, observation));

  const unreachable = deliveries.some((d) => d.networkError !== null && d.networkError !== 'timeout');
  if (unreachable) return { verdict: 'error', errorCode: 'RECEIVER_UNREACHABLE', checks };

  // A receiver check with nothing to look at says nothing about the receiver.
  const nothingSent =
    deliveries.length === 0 ||
    expectations.some((e) => e.type === 'response_status' && select(e.delivery, deliveries).length === 0);
  const setupMissed = checks.some((c) => c.scope === 'setup' && !c.passed);
  if (nothingSent || setupMissed) return { verdict: 'error', errorCode: 'SETUP_MISMATCH', checks };

  const verdict = checks.every((c) => c.passed) ? 'passed' : 'failed';
  return { verdict, errorCode: null, checks };
}

function check(expectation: Expectation, { events, deliveries }: Observation): Check {
  switch (expectation.type) {
    case 'response_status': {
      const selected = select(expectation.delivery, deliveries);
      return {
        scope: 'receiver',
        name: expectation.type,
        expected: expectation.anyOf.join(' or '),
        actual: join(selected.map((d) => d.networkError ?? String(d.responseStatus)), 'no delivery'),
        passed: selected.length > 0 && selected.every((d) => matches(d.responseStatus, expectation.anyOf)),
      };
    }
    case 'response_time': {
      const slowest = Math.max(...deliveries.map((d) => d.latencyMs ?? 0));
      const broken = deliveries.find((d) => d.networkError !== null);
      return {
        scope: 'receiver',
        name: expectation.type,
        expected: `≤ ${expectation.maxMs} ms`,
        actual: deliveries.length === 0 ? 'no delivery' : (broken?.networkError ?? `${slowest} ms`),
        passed: deliveries.length > 0 && !broken && slowest <= expectation.maxMs,
      };
    }
    case 'event_received': {
      const count = events.filter((e) => e.type === expectation.eventType).length;
      return {
        scope: 'setup',
        name: expectation.type,
        expected: `${expectation.eventType} × ${expectation.count}`,
        actual: `${expectation.eventType} × ${count}`,
        passed: count >= expectation.count,
      };
    }
    case 'event_field': {
      const values = events
        .filter((e) => e.type === expectation.eventType)
        .map((e) => read(e.object, expectation.path));
      return {
        scope: 'setup',
        name: expectation.type,
        expected: `${expectation.path} = ${JSON.stringify(expectation.equals)}`,
        actual: join(values.map((v) => (v === undefined ? '(missing)' : JSON.stringify(v))), 'no event'),
        passed: values.some((v) => v === expectation.equals),
      };
    }
    default:
      return unhandled(expectation);
  }
}

function select(which: 'all' | number, deliveries: Delivery[]): Delivery[] {
  return which === 'all' ? deliveries : deliveries.filter((d) => d.seq === which);
}

function matches(status: number | null, anyOf: StatusMatch[]): boolean {
  if (status === null) return false;
  return anyOf.some((m) => (typeof m === 'number' ? m === status : m[0] === String(status)[0]));
}

function read(object: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((value, key) => {
    if (value === null || typeof value !== 'object' || !Object.hasOwn(value, key)) return undefined;
    return (value as Record<string, unknown>)[key];
  }, object);
}

function join(parts: string[], empty: string): string {
  return parts.length ? parts.join(', ') : empty;
}

// Does not compile if an expectation type is added without handling it.
function unhandled(expectation: never): never {
  throw new Error(`Unhandled expectation: ${JSON.stringify(expectation)}`);
}
