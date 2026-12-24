import { z } from 'zod';

const StatusMatch = z.union([
  z.enum(['2xx', '3xx', '4xx', '5xx']),
  z.number().int().min(100).max(599),
]);
export type StatusMatch = z.infer<typeof StatusMatch>;

// The contract of readme section 2.2. The type decides the verdict.
export const Expectation = z.discriminatedUnion('type', [
  // Receiver expectations: not met -> run "failed"
  z.strictObject({
    type: z.literal('response_status'),
    delivery: z.union([z.literal('all'), z.number().int().positive()]).default('all'),
    anyOf: z.array(StatusMatch).min(1),
  }),
  z.strictObject({ type: z.literal('response_time'), maxMs: z.number().int().positive() }),

  // Setup expectations: not met -> run "error"
  z.strictObject({
    type: z.literal('event_received'),
    eventType: z.string(),
    count: z.number().int().positive().default(1),
  }),
  z.strictObject({
    type: z.literal('event_field'),
    eventType: z.string(),
    path: z.string(),
    equals: z.union([z.string(), z.number(), z.boolean(), z.null()]),
  }),
]);
export type Expectation = z.infer<typeof Expectation>;

export type NetworkError = 'timeout' | 'refused' | 'dns' | 'tls';

export interface Observation {
  /** Distinct events of the run. `object` is the event's data.object. */
  events: { type: string; object: unknown }[];
  /** Every HTTP attempt, in the order it was sent. */
  deliveries: {
    seq: number;
    responseStatus: number | null;
    latencyMs: number | null;
    networkError: NetworkError | null;
  }[];
}

export interface Check {
  scope: 'receiver' | 'setup';
  name: Expectation['type'];
  expected: string;
  actual: string | null;
  passed: boolean;
}

export interface Evaluation {
  verdict: 'passed' | 'failed' | 'error';
  errorCode: 'RECEIVER_UNREACHABLE' | 'SETUP_MISMATCH' | null;
  checks: Check[];
}
