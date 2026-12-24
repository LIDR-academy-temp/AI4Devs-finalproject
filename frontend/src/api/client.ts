import type { Category, Delivery, Listener, Overrides, Platform, PlatformInput, Preflight, Run, RunFilter, RunPage, RunSummary, Scenario, StudioEvent } from './types.ts';

async function send(method: string, url: string, body?: unknown): Promise<Response> {
  const response = await fetch(url, {
    method,
    ...(body !== undefined && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  }).catch(() => null);
  if (response?.ok) return response;
  // The proxy answers 5xx without our error format when the backend is down.
  const error = (await response?.json().catch(() => null)) as { message?: string } | null | undefined;
  throw new Error(error?.message ?? 'The API is not answering. Is the backend running on port 3001?');
}

async function json<T>(method: string, url: string, body?: unknown): Promise<T> {
  return (await send(method, url, body)).json() as Promise<T>;
}

function query(params: Record<string, string | number | null | undefined>): string {
  const entries = Object.entries(params).filter(([, value]) => value !== null && value !== undefined);
  return new URLSearchParams(entries.map(([key, value]) => [key, String(value)])).toString();
}

const evidenceUrl = (format: 'md' | 'json', runIds: number[]) =>
  `/api/evidence?format=${format}&${runIds.map((id) => `runId=${id}`).join('&')}`;

export const api = {
  platforms: () => json<Platform[]>('GET', '/api/platforms'),
  createPlatform: (input: PlatformInput) => json<Platform>('POST', '/api/platforms', input),
  updatePlatform: (id: number, input: PlatformInput) => json<Platform>('PATCH', `/api/platforms/${id}`, input),
  listener: (platformId: number) => json<Listener>('GET', `/api/platforms/${platformId}/listener`),
  controlListener: (platformId: number, action: 'start' | 'restart' | 'stop') =>
    json<Listener>('POST', `/api/platforms/${platformId}/listener`, { action }),
  preflight: (platformId: number, scenarioId: string) =>
    json<Preflight>('GET', `/api/platforms/${platformId}/preflight?${query({ scenarioId })}`),
  scenarios: (platformId: number) => json<Scenario[]>('GET', `/api/scenarios?${query({ platformId })}`),
  createRuns: (body: { platformId: number; scenarioId?: string; category?: Category; overrides?: Overrides }) =>
    json<{ runs: RunSummary[] }>('POST', '/api/runs', body),
  runs: (filter: RunFilter & { platformId: number; from: string | null; limit: number }) =>
    json<RunPage>('GET', `/api/runs?${query({ ...filter })}`),
  run: (id: number) => json<Run>('GET', `/api/runs/${id}`),
  events: (runId: number) => json<{ items: StudioEvent[] }>('GET', `/api/events?${query({ runId })}`),
  resend: (eventId: number) => json<Delivery>('POST', `/api/events/${eventId}/deliveries`),
  evidenceUrl,
  markdown: async (runIds: number[]) => (await send('GET', evidenceUrl('md', runIds))).text(),
};

export const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error));
