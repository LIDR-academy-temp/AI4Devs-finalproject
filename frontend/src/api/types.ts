// Types of the contract in readme section 4.
export type Category = 'positive' | 'negative' | 'edge' | 'reliability' | 'security';
export type DunningOutcome = 'canceled' | 'unpaid' | 'past_due';
export type RunStatus = 'queued' | 'running' | 'passed' | 'failed' | 'error';

export interface Platform {
  id: number;
  name: string;
  receiverUrl: string;
  allowRemote: boolean;
  keyLast4: string | null;
  secretSource: 'cli' | 'manual';
  dunningOutcome: DunningOutcome;
  subscribedEvents: string[];
}

export interface PlatformInput {
  name?: string;
  receiverUrl?: string;
  allowRemote?: boolean;
  apiKey?: string;
  secretSource?: 'cli' | 'manual';
  signingSecret?: string;
  dunningOutcome?: DunningOutcome;
  subscribedEvents?: string[];
}

export interface Listener {
  state: 'stopped' | 'starting' | 'ready' | 'failed';
  pid: number | null;
  lastError: string | null;
  logs: string[];
  /** Stripe is the local simulator, not the real one. */
  simulated: boolean;
}

/** What can be changed in one run. */
export interface Overrides {
  data: unknown;
  clock?: { startDate?: string; advanceDays: number };
}

export interface RunFilter {
  status: RunStatus | null;
  category: Category | null;
  scenarioId: string | null;
}

export interface Preflight {
  ready: boolean;
  checks: { name: 'key' | 'listener' | 'receiver' | 'events'; ok: boolean; errorCode?: string; hint?: string }[];
}

export interface RunSummary {
  id: number;
  batchId: string | null;
  platformId: number;
  scenarioId: string;
  status: RunStatus;
  errorCode: string | null;
  createdAt: string;
  finishedAt: string | null;
}

export interface Scenario {
  id: string;
  category: Category;
  name: string;
  sourceType: 'sandbox' | 'clock' | 'fixture';
  definition: {
    source: { events?: string[]; data: Record<string, unknown>; startDate?: string | null; advanceDays?: number };
    delivery: { signature: string; copies: number; order: string; delayMs: number };
    expectations: { type: string; anyOf?: (string | number)[] }[];
    limitation: string | null;
  };
  lastRun: RunSummary | null;
}

export interface Delivery {
  id: number;
  eventId: number;
  eventType: string;
  seq: number;
  attempt: number;
  signatureMode: 'valid' | 'invalid' | 'missing' | 'expired';
  requestHeaders: Record<string, string>;
  responseStatus: number | null;
  responseHeaders: Record<string, string> | null;
  responseBody: string | null;
  latencyMs: number | null;
  networkError: string | null;
  sentAt: string;
}

export interface Run extends RunSummary {
  errorMessage: string | null;
  receiverUrl: string;
  limitation: string | null;
  checks: { scope: 'receiver' | 'setup'; name: string; expected: string; actual: string | null; passed: boolean }[];
  deliveries: Delivery[];
  testClockId: string | null;
  apiCalls: { seq: number; method: string; path: string; responseStatus: number | null; requestBody: unknown; responseBody: unknown }[];
}

export interface StudioEvent {
  id: number;
  stripeEventId: string;
  type: string;
  payload: unknown;
  deliveries: Delivery[];
}

export interface RunPage {
  items: RunSummary[];
  nextCursor: string | null;
  stats: { total: number; passed: number; failed: number; error: number; avgLatencyMs: number | null };
}
