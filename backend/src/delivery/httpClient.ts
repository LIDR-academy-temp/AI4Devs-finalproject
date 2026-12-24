import type { NetworkError } from '../checker/schema.ts';

export interface HttpResult {
  responseStatus: number | null;
  responseHeaders: Record<string, string> | null;
  responseBody: string | null;
  latencyMs: number;
  networkError: NetworkError | null;
}

export type Post = (url: string, headers: Record<string, string>, body: string) => Promise<HttpResult>;

const MAX_BODY_BYTES = 64 * 1024;

export function httpPost(timeoutMs = 10_000): Post {
  return async (url, headers, body) => {
    const start = performance.now();
    const elapsed = () => Math.round(performance.now() - start);
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body,
        redirect: 'manual', // Stripe does not follow redirects either
        signal: AbortSignal.timeout(timeoutMs),
      });
      const responseBody = await readUpTo(response, MAX_BODY_BYTES);
      return {
        responseStatus: response.status,
        responseHeaders: Object.fromEntries(response.headers),
        responseBody,
        latencyMs: elapsed(),
        networkError: null,
      };
    } catch (error) {
      return { responseStatus: null, responseHeaders: null, responseBody: null, latencyMs: elapsed(), networkError: classify(error) };
    }
  };
}

async function readUpTo(response: Response, limit: number): Promise<string> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of response.body ?? []) {
    chunks.push(chunk);
    size += chunk.length;
    if (size >= limit) break;
  }
  return Buffer.concat(chunks).subarray(0, limit).toString('utf8');
}

function classify(error: unknown): NetworkError {
  if (error instanceof Error && error.name === 'TimeoutError') return 'timeout';
  const code = String((error as { cause?: { code?: string } }).cause?.code ?? '');
  if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') return 'dns';
  if (/CERT|SSL|TLS/.test(code)) return 'tls';
  if (/TIMEOUT|ETIMEDOUT/.test(code)) return 'timeout';
  return 'refused';
}
