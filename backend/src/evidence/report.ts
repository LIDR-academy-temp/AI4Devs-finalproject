import type { Repositories } from '../db/repositories.ts';
import type { Run } from '../db/runs.ts';
import { redact } from './redact.ts';

export function collectEvidence(repositories: Repositories, runs: Run[], simulated = false) {
  const items = runs.map((run) => {
    const { definition, ...rest } = run;
    const events = repositories.events.list({ runId: run.id, limit: 100 });
    return {
      ...rest,
      platform: repositories.platforms.find(run.platformId)?.name ?? `Platform ${run.platformId} (archived)`,
      scenario: definition.name,
      category: definition.category,
      limitation: definition.limitation,
      checks: repositories.runs.checksOf(run.id),
      apiCalls: repositories.runs.apiCallsOf(run.id),
      deliveries: repositories.events.deliveriesOf('run', run.id),
      events: events.toReversed().map((e) => ({ id: e.id, stripeEventId: e.stripeEventId, type: e.type, payload: JSON.parse(e.rawBody) as unknown })),
    };
  });
  const count = (status: string) => items.filter((run) => run.status === status).length;
  return {
    generatedAt: new Date().toISOString(),
    /** Evidence made with the local simulator says nothing about the real Stripe. */
    stripe: simulated ? ('simulated' as const) : ('sandbox' as const),
    summary: { total: items.length, passed: count('passed'), failed: count('failed'), error: count('error') },
    runs: items,
  };
}
export type Evidence = ReturnType<typeof collectEvidence>;

export const toJson = (evidence: Evidence): string => redact(JSON.stringify(evidence, null, 2));

export function toMarkdown({ generatedAt, stripe, summary, runs }: Evidence): string {
  const platforms = [...new Set(runs.map((run) => run.platform))].join(', ');
  const lines = [
    `# Stripe webhook evidence: ${platforms}`,
    `Generated ${generatedAt} · ${summary.total} ${summary.total === 1 ? 'run' : 'runs'} · ${summary.passed} passed · ${summary.failed} failed · ${summary.error} error`,
  ];
  if (stripe === 'simulated') lines.push('', '> Stripe was simulated on this machine. These results do not come from a real sandbox.');
  for (const run of runs) {
    lines.push('', `## Run ${run.id} · ${run.status.toUpperCase()} · ${capitalize(run.category)} · ${run.scenario}`);
    lines.push(`- Platform: ${run.platform}`, `- Receiver: ${run.receiverUrl}`, `- Started: ${run.createdAt}`);
    if (run.errorCode) lines.push(`- Error: ${run.errorCode}. ${run.errorMessage ?? ''}`);
    if (run.limitation) lines.push(`- Known limit: ${run.limitation}`);
    if (run.checks.length) {
      lines.push('', '| Check | Expected | Actual | Result |', '|---|---|---|---|');
      for (const c of run.checks) lines.push(`| ${c.name} | ${cell(c.expected)} | ${cell(c.actual ?? '')} | ${c.passed ? 'PASS' : 'FAIL'} |`);
    }
    if (run.apiCalls.length) {
      lines.push('', 'Requests to Stripe:', '');
      for (const c of run.apiCalls) lines.push(`${c.seq}. \`${c.method} ${c.path}\` → ${c.responseStatus ?? 'no response'}`);
    }
    for (const d of run.deliveries) {
      const outcome = d.networkError ?? String(d.responseStatus);
      lines.push('', `### Delivery ${d.seq}: ${d.eventType}, signature ${d.signatureMode}, attempt ${d.attempt}`);
      lines.push(`Response (${outcome}, ${d.latencyMs} ms):`, block(d.responseBody || '(empty)'));
      lines.push('Request headers:', block(Object.entries(d.requestHeaders).map(([k, v]) => `${k}: ${v}`).join('\n')));
    }
    for (const e of run.events) lines.push('', `Payload of ${e.stripeEventId}:`, block(JSON.stringify(e.payload, null, 2), 'json'));
  }
  return redact(lines.join('\n') + '\n');
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const cell = (text: string) => text.replaceAll('|', '\\|').replaceAll('\n', ' ');

/** The fence is longer than any run of backticks inside, so a response cannot break out of its block. */
function block(text: string, language = ''): string {
  const longest = Math.max(2, ...(text.match(/`+/g) ?? []).map((run) => run.length));
  const fence = '`'.repeat(longest + 1);
  return `${fence}${language}\n${text}\n${fence}`;
}
