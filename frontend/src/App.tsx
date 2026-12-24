import { useCallback, useEffect, useRef, useState } from 'react';
import { api, messageOf } from './api/client.ts';
import type { Platform, Preflight, RunFilter, RunPage, Scenario } from './api/types.ts';
import { PlatformDialog } from './components/PlatformDialog.tsx';
import { EvidencePane } from './panes/EvidencePane.tsx';
import { PlatformPane } from './panes/PlatformPane.tsx';
import { ScenarioPane } from './panes/ScenarioPane.tsx';

const PAGE = 25;
const MAX_RUNS = 100; // the limit of the API for one request
const NO_FILTER: RunFilter = { status: null, category: null, scenarioId: null };
const FIRST_SCENARIO = 'sec-valid'; // works with the demo receiver and without a Stripe key

export function App() {
  const [platforms, setPlatforms] = useState<Platform[] | null>(null);
  const [platformId, setPlatformId] = useState<number | null>(null);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [scenarioId, setScenarioId] = useState(FIRST_SCENARIO);
  const [preflight, setPreflight] = useState<Preflight | null>(null);
  const [page, setPage] = useState<RunPage | null>(null);
  const [filter, setFilter] = useState(NO_FILTER);
  const [limit, setLimit] = useState(PAGE);
  const [simulated, setSimulated] = useState(false);
  const [from, setFrom] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(0);
  const [recheck, setRecheck] = useState(0);
  const [dialog, setDialog] = useState<'new' | 'edit' | null>(null);
  const [message, setMessage] = useState('');
  const [failure, setFailure] = useState<string | null>(null);

  const platform = platforms?.find((p) => p.id === platformId) ?? platforms?.[0];
  const activeId = platform?.id;
  const notify = useCallback((text: string) => setMessage(text), []);

  useEffect(() => {
    api.platforms().then(setPlatforms).catch((error) => setFailure(messageOf(error)));
  }, []);

  useEffect(() => {
    if (activeId !== undefined) api.listener(activeId).then((listener) => setSimulated(listener.simulated)).catch(() => {});
  }, [activeId]);

  // Runs and last results. While something is running it asks again every second.
  useEffect(() => {
    if (activeId === undefined) return;
    let current = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const load = async () => {
      try {
        const [runs, catalog] = await Promise.all([api.runs({ platformId: activeId, ...filter, from, limit }), api.scenarios(activeId)]);
        if (!current) return;
        setPage(runs);
        setScenarios(catalog);
        const active = catalog.some((s) => s.lastRun?.finishedAt === null);
        if (active) timer = setTimeout(load, 1000);
      } catch (error) {
        if (current) setMessage(messageOf(error));
      }
    };
    void load();
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [activeId, filter, from, limit, refresh]);

  useEffect(() => {
    if (activeId === undefined) return;
    let current = true;
    api.preflight(activeId, scenarioId).then((result) => current && setPreflight(result)).catch((error) => setMessage(messageOf(error)));
    return () => void (current = false);
  }, [activeId, scenarioId, recheck, platforms]);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 5000);
    return () => clearTimeout(timer);
  }, [message]);

  const launch = (body: Omit<Parameters<typeof api.createRuns>[0], 'platformId'>) =>
    api.createRuns({ platformId: activeId!, ...body })
      .then(({ runs }) => { notify(runs.length === 1 ? 'Run queued' : `${runs.length} runs queued`); setRefresh((n) => n + 1); })
      .catch((error) => notify(messageOf(error)));

  const replace = (saved: Platform) => setPlatforms((all) => (all?.some((p) => p.id === saved.id) ? all.map((p) => (p.id === saved.id ? saved : p)) : [...(all ?? []), saved]));

  // The screen changes at once: a second click must start from the first one, not from the last answer.
  const lastChange = useRef(0);
  const subscribe = (subscribedEvents: string[]) => {
    if (!platform) return;
    const change = ++lastChange.current;
    replace({ ...platform, subscribedEvents });
    api.updatePlatform(platform.id, { subscribedEvents })
      .then((saved) => { if (change === lastChange.current) replace(saved); })
      .catch((error) => { notify(messageOf(error)); void api.platforms().then(setPlatforms); });
  };

  // Results and evidence of the previous platform must not show under the new one while it loads.
  // Choosing the same one again loads nothing, so it must clear nothing.
  const selectPlatform = (id: number) => {
    if (id === activeId) return;
    setPreflight(null);
    setPage(null);
    setLimit(PAGE);
    setPlatformId(id);
  };
  const selectScenario = (id: string) => {
    if (id === scenarioId) return;
    setPreflight(null);
    setScenarioId(id);
  };
  const check = useCallback(() => { setPreflight(null); setRecheck((n) => n + 1); }, []);
  const catalog = scenarios.map((s) => (s.lastRun?.platformId === activeId ? s : { ...s, lastRun: null }));
  const selected = catalog.find((s) => s.id === scenarioId);
  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b border-line bg-surface px-4 py-3">
        <h1 className="font-bold text-white">Stripe Webhook Studio</h1>
        <button type="button" className="btn" onClick={() => setDialog('new')}>New platform</button>
      </header>

      {simulated && <p className="border-b border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs text-amber-200">Stripe is simulated on this machine. Good for trying the tool, not as evidence about a real sandbox.</p>}
      {failure && <p role="alert" className="p-6 text-rose-300">{failure}</p>}
      {!failure && platforms?.length === 0 && <p className="p-6">There are no platforms. Create one, or run <code>npm run db:seed</code> to load the demo.</p>}
      {!failure && platform && !selected && <p className="p-6 text-slate-400">Loading…</p>}
      {platform && selected && (
        <main className="grid grid-cols-1 lg:min-h-[calc(100vh-57px)] lg:grid-cols-12">
          <PlatformPane platforms={platforms!} platform={platform} preflight={preflight}
            onSelect={selectPlatform} onEdit={() => setDialog('edit')} onCheck={check} notify={notify}
            onEvents={subscribe} />
          <ScenarioPane scenarios={catalog} selected={selected} onSelect={selectScenario}
            onRun={(overrides) => launch({ scenarioId: selected.id, overrides })} onRunAll={() => launch({ category: selected.category })} />
          {page && <EvidencePane page={page} scenarios={scenarios} filter={filter} onFilter={setFilter}
            onOlder={page.nextCursor && limit < MAX_RUNS ? () => setLimit(limit + PAGE) : undefined} onClear={() => setFrom(new Date().toISOString())} notify={notify} />}
        </main>
      )}

      {dialog && <PlatformDialog platform={dialog === 'edit' ? platform ?? null : null} onClose={() => setDialog(null)}
        onSaved={(saved) => { replace(saved); selectPlatform(saved.id); setDialog(null); notify('Platform saved'); }} />}
      <div role="status" className={message ? 'fixed right-5 bottom-5 max-w-sm rounded-lg border border-blurple bg-surface px-4 py-2.5 text-sm text-white shadow-xl' : 'sr-only'}>{message}</div>
    </div>
  );
}
