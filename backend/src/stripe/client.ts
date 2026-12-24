import Stripe from 'stripe';
import { RunError } from '../domain/errors.ts';
import { redact } from '../evidence/redact.ts';

/** One request to Stripe, as it is stored: redacted. */
export interface ApiCall {
  method: string;
  path: string;
  idempotencyKey: string | null;
  requestBody: Record<string, string> | null;
  responseStatus: number | null;
  responseBody: unknown;
}

export interface StripeClientOptions {
  apiKey: string;
  /** Only for the simulated Stripe. By default, api.stripe.com. */
  baseUrl?: string | undefined;
  onCall: (call: ApiCall) => void;
}

/** The official SDK, with every request recorded on its way. */
export function stripeClient({ apiKey, baseUrl, onCall }: StripeClientOptions): Stripe {
  const recordingFetch: typeof fetch = async (input, init) => {
    const { pathname, search } = new URL(String(input));
    const method = init?.method ?? 'GET';
    const call = {
      method,
      path: pathname + search,
      idempotencyKey: new Headers(init?.headers).get('idempotency-key'),
      requestBody: typeof init?.body === 'string' && init.body ? Object.fromEntries(new URLSearchParams(redact(init.body))) : null,
    };
    // Waiting for a clock asks the same question many times: noise in the evidence.
    const polling = method === 'GET' && pathname.includes('/test_clocks/');
    try {
      const response = await fetch(input, init);
      if (!polling) onCall({ ...call, responseStatus: response.status, responseBody: readJson(await response.clone().text()) });
      return response;
    } catch (error) {
      onCall({ ...call, responseStatus: null, responseBody: null });
      throw error;
    }
  };
  const base = baseUrl === undefined ? undefined : new URL(baseUrl);
  return new Stripe(apiKey, {
    httpClient: Stripe.createFetchHttpClient(recordingFetch),
    maxNetworkRetries: 2,
    telemetry: false,
    ...(base && { protocol: 'http' as const, host: base.hostname, port: base.port }),
  });
}

/** A declined card makes the SDK throw. In a test that is the expected path, not a problem. */
export async function allowDecline<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof Stripe.errors.StripeCardError) return null;
    throw error;
  }
}

export function toRunError(error: unknown): unknown {
  if (error instanceof Stripe.errors.StripeAuthenticationError || error instanceof Stripe.errors.StripePermissionError) {
    return new RunError('INVALID_KEY', `Stripe rejected the key of the platform: ${redact(error.message)}`);
  }
  if (error instanceof Stripe.errors.StripeError) return new RunError('STRIPE_ERROR', `Stripe answered: ${redact(error.message)}`);
  return error;
}

function readJson(text: string): unknown {
  try {
    return JSON.parse(redact(text));
  } catch {
    return null;
  }
}
