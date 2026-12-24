import { useEffect, useState } from 'react';
import { api, messageOf } from '../api/client.ts';
import type { Category, Run, RunFilter, RunPage, RunStatus, RunSummary, Scenario, StudioEvent } from '../api/types.ts';
import { CATEGORIES } from '../categories.ts';
import { Dialog } from '../components/Dialog.tsx';
import { StatusBadge } from '../components/StatusBadge.tsx';

const FILTERS: [RunStatus | null, string][] = [[null, 'All'], ['passed', 'Passed'], ['failed', 'Failed'], ['error', 'Error']];

interface Props {
  page: RunPage;
  scenarios: Scenario[];
  filter: RunFilter;
  onFilter: (filter: RunFilter) => void;
  /** Undefined if there are no older runs to show. */
  onOlder: (() => void) | undefined;
  onClear: () => void;
  notify: (message: string) => void;
}

export function EvidencePane({ page, scenarios, filter, onFilter, onOlder, onClear, notify }: Props) {
  const [preview, setPreview] = useState<string | null>(null);
  const { stats } = page;
  const finished = page.items.filter((run) => run.finishedAt !== null).map((run) => run.id);
  const withMarkdown = (use: (text: string) => unknown) => api.markdown(finished).then(use).catch((error) => notify(messageOf(error)));
  const nothing = finished.length === 0;

  return (
    <section aria-label="Evidence" className="space-y-4 bg-surface/30 p-4 lg:col-span-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="heading">Evidence</h2>
        <div className="flex gap-1.5">
          <button type="button" className="btn" disabled={nothing} onClick={() => withMarkdown(async (text) => { await navigator.clipboard.writeText(text); notify('Evidence copied as Markdown'); })}>Copy MD</button>
          <button type="button" className="btn" disabled={nothing} onClick={() => withMarkdown(setPreview)}>Preview</button>
          {!nothing && (['md', 'json'] as const).map((format) => (
            <a key={format} className="btn" href={api.evidenceUrl(format, finished)} download aria-label={`Download .${format}`}>.{format.toUpperCase()}</a>
          ))}
        </div>
      </div>

      <dl className="card grid grid-cols-5 gap-2 text-center">
        {([['Total', stats.total, 'text-white'], ['Passed', stats.passed, 'text-emerald-300'], ['Failed', stats.failed, 'text-rose-300'], ['Error', stats.error, 'text-amber-300'],
          ['Average', stats.avgLatencyMs === null ? '–' : `${stats.avgLatencyMs} ms`, 'text-indigo-300']] as const).map(([name, value, color]) => (
          <div key={name} className="flex flex-col-reverse"><dt className="text-[11px] text-slate-400">{name}</dt><dd className={`font-mono text-sm font-bold ${color}`}>{value}</dd></div>
        ))}
      </dl>

      <div className="flex items-center justify-between">
        <div className="flex gap-1.5" role="group" aria-label="Filter by result">
          {FILTERS.map(([status, name]) => (
            <button key={name} type="button" aria-pressed={filter.status === status} onClick={() => onFilter({ ...filter, status })}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium ${filter.status === status ? 'bg-blurple text-white' : 'bg-surface text-slate-300 hover:bg-slate-800'}`}>{name}</button>
          ))}
        </div>
        <button type="button" className="btn" title="The history is kept" onClick={onClear}>Clear view</button>
      </div>

      <label className="block"><span className="sr-only">Filter by category or scenario</span>
        <select className="field" value={filter.scenarioId ?? filter.category ?? ''} onChange={(e) => {
          const { value } = e.target;
          const isScenario = scenarios.some((s) => s.id === value);
          onFilter({ ...filter, scenarioId: isScenario ? value : null, category: !isScenario && value ? (value as Category) : null });
        }}>
          <option value="">Every category and scenario</option>
          {CATEGORIES.map(([category, name]) => (
            <optgroup key={category} label={name}>
              <option value={category}>All in {name}</option>
              {scenarios.filter((s) => s.category === category).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </optgroup>
          ))}
        </select></label>

      {page.items.length === 0 && <p className="card text-sm text-slate-400">{filter.status || filter.category || filter.scenarioId ? 'No runs match these filters.' : 'No runs yet. Pick a scenario and press Run.'}</p>}
      <ul className="space-y-3">
        {page.items.map((run, index) => (
          <RunCard key={`${run.id}-${run.status}`} summary={run} name={scenarios.find((s) => s.id === run.scenarioId)?.name ?? run.scenarioId} startOpen={index === 0} notify={notify} />
        ))}
      </ul>
      {onOlder && <button type="button" className="btn w-full" onClick={onOlder}>Show older runs</button>}

      {preview !== null && <Dialog title="Evidence in Markdown" onClose={() => setPreview(null)}><pre className="code max-h-[60vh]">{preview}</pre></Dialog>}
    </section>
  );
}

function RunCard({ summary, name, startOpen, notify }: { summary: RunSummary; name: string; startOpen: boolean; notify: (message: string) => void }) {
  const [open, setOpen] = useState(startOpen);
  const [detail, setDetail] = useState<{ run: Run; events: StudioEvent[] } | null>(null);
  const [version, setVersion] = useState(0);
  const finished = summary.finishedAt !== null;

  useEffect(() => {
    if (!open || !finished) return;
    let current = true;
    Promise.all([api.run(summary.id), api.events(summary.id)])
      .then(([run, events]) => current && setDetail({ run, events: events.items }))
      .catch((error) => notify(messageOf(error)));
    return () => void (current = false);
  }, [open, finished, summary.id, version, notify]);

  return (
    <li className="card" data-testid={`run-${summary.scenarioId}`}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-2 text-left">
        <span><span className="block text-sm font-medium text-white">{name}</span>
          <span className="text-xs text-slate-400">Run {summary.id} · {new Date(summary.createdAt).toLocaleTimeString()}</span></span>
        <StatusBadge status={summary.status} />
      </button>
      {open && detail && <RunDetail {...detail} notify={notify} onResent={() => setVersion(version + 1)} />}
    </li>
  );
}

function RunDetail({ run, events, notify, onResent }: { run: Run; events: StudioEvent[]; notify: (message: string) => void; onResent: () => void }) {
  // Resends belong to the event and not to the run, so they come from the events.
  const deliveries = events.flatMap((e) => e.deliveries).toSorted((a, b) => a.id - b.id);
  const [tab, setTab] = useState<'Response' | 'Headers' | 'Payload' | 'Stripe API'>('Response');
  const tabs = (['Response', 'Headers', 'Payload', 'Stripe API'] as const).filter((t) => (t === 'Stripe API' ? run.apiCalls.length : t === 'Payload' ? events.length : deliveries.length) > 0);
  const shown = tabs.includes(tab) ? tab : tabs[0];

  // The tool cannot tell a broken receiver from one that was set up with another secret.
  const validRejected = run.status === 'failed' && run.deliveries.some((d) => d.signatureMode === 'valid' && [400, 401, 403].includes(d.responseStatus ?? 0));

  const resend = (event: StudioEvent) =>
    api.resend(event.id)
      .then((d) => { notify(`Resent: ${d.networkError ?? d.responseStatus}`); onResent(); })
      .catch((error) => notify(messageOf(error)));

  return (
    <div className="mt-3 space-y-3 border-t border-line pt-3 text-xs">
      {run.errorCode && <p className="text-amber-300"><strong className="font-mono">{run.errorCode}</strong>: {run.errorMessage}</p>}
      {run.checks.length > 0 && (
        <table className="w-full text-left">
          <thead className="text-slate-400"><tr><th className="font-normal">Check</th><th className="font-normal">Expected</th><th className="font-normal">Actual</th><th className="font-normal">Result</th></tr></thead>
          <tbody>
            {run.checks.map((c, i) => (
              <tr key={i} className="align-top"><td className="py-1 pr-2">{c.name}</td><td className="py-1 pr-2 font-mono break-all">{c.expected}</td><td className="py-1 pr-2 font-mono break-all">{c.actual}</td>
                <td className={`py-1 font-semibold ${c.passed ? 'text-emerald-300' : c.scope === 'receiver' ? 'text-rose-300' : 'text-amber-300'}`}>{c.passed ? 'Pass' : 'Fail'}</td></tr>
            ))}
          </tbody>
        </table>
      )}
      {validRejected && <p className="text-amber-300">The receiver rejected a valid signature. First check that the platform has the same signing secret as the receiver.</p>}
      {run.limitation && <p className="text-slate-400">Known limit: {run.limitation}</p>}

      {tabs.length > 0 && (
        <>
          <div className="flex gap-1.5" role="group" aria-label="Evidence detail">
            {tabs.map((t) => (
              <button key={t} type="button" aria-pressed={shown === t} onClick={() => setTab(t)} className={`rounded-lg px-2.5 py-1 ${shown === t ? 'bg-slate-700 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>{t}</button>
            ))}
          </div>
          {shown === 'Stripe API' && run.apiCalls.map((c) => (
            <details key={c.seq}>
              <summary className="cursor-pointer font-mono break-all text-slate-300">{c.method} {c.path} → {c.responseStatus ?? 'no response'}</summary>
              <pre className="code mt-1">{JSON.stringify({ request: c.requestBody, response: c.responseBody }, null, 2)}</pre>
            </details>
          ))}
          {shown === 'Stripe API' ? null : shown === 'Payload'
            ? events.toReversed().map((e) => <pre key={e.id} className="code">{JSON.stringify(e.payload, null, 2)}</pre>)
            : deliveries.map((d) => (
              <div key={d.id}>
                <p className="mb-1 text-slate-300">
                  <strong className="font-mono">{d.networkError ?? d.responseStatus}</strong> · {d.eventType} · attempt {d.attempt} · signature {d.signatureMode} · {d.latencyMs} ms
                  {!run.deliveries.some((own) => own.id === d.id) && ' · resent by hand'}
                </p>
                <pre className="code">{shown === 'Response' ? d.responseBody || '(empty)' : Object.entries(d.requestHeaders).map(([k, v]) => `${k}: ${v}`).join('\n')}</pre>
              </div>
            ))}
          <div className="flex flex-wrap gap-1.5">
            {events.toReversed().filter((e) => e.deliveries.length > 0).map((e) => <button key={e.id} type="button" className="btn" onClick={() => resend(e)}>Resend {e.type}</button>)}
          </div>
        </>
      )}
    </div>
  );
}
