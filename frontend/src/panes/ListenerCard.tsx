import { useCallback, useEffect, useState } from 'react';
import { api, messageOf } from '../api/client.ts';
import type { Listener, Platform } from '../api/types.ts';

const STATES: Record<Listener['state'], [name: string, color: string]> = {
  stopped: ['Stopped', 'text-slate-300'],
  starting: ['Starting…', 'text-indigo-300'],
  ready: ['Ready', 'text-emerald-300'],
  failed: ['Failed', 'text-amber-300'],
};

interface Props {
  platform: Platform;
  /** The preflight depends on this state. */
  onChange: () => void;
  notify: (message: string) => void;
}

/** State and controls of `stripe listen`. Use the platform ID as key, so nothing of the previous one shows. */
export function ListenerCard({ platform, onChange, notify }: Props) {
  const [listener, setListener] = useState<Listener | null>(null);
  const [showLogs, setShowLogs] = useState(false);
  const state = listener?.state;

  const load = useCallback(() => api.listener(platform.id).then(setListener).catch((error) => notify(messageOf(error))), [platform.id, notify]);
  // "platform" changes when its key or its events do, and then the listener restarts.
  useEffect(() => void load(), [load, platform]);
  useEffect(() => {
    if (state === undefined || state === 'stopped') return;
    const timer = setInterval(load, state === 'starting' ? 500 : 3000);
    return () => clearInterval(timer);
  }, [state, load]);
  useEffect(() => { if (state) onChange(); }, [state, onChange]);

  const control = (action: 'start' | 'restart' | 'stop') =>
    api.controlListener(platform.id, action).then(setListener).catch((error) => notify(messageOf(error)));

  if (!listener || !state) return null;
  const [name, color] = STATES[state];
  const running = state === 'ready' || state === 'starting';
  return (
    <section aria-label="Stripe CLI listener" className="card space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="heading">Stripe CLI listener</h2>
        <span role="status" className={`text-xs font-semibold ${color}`}>{name}</span>
      </div>
      {listener.lastError && <p className="text-xs break-words text-amber-300">{listener.lastError}</p>}
      {platform.keyLast4
        ? (
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className="btn" onClick={() => control(running ? 'restart' : 'start')}>{running ? 'Restart' : 'Start listener'}</button>
            {running && <button type="button" className="btn" onClick={() => control('stop')}>Stop</button>}
            {listener.logs.length > 0 && <button type="button" className="btn" aria-expanded={showLogs} onClick={() => setShowLogs(!showLogs)}>Logs</button>}
          </div>
        )
        : <p className="text-xs text-slate-400">Add a sandbox key to use the scenarios that need Stripe. The fixture ones work without it.</p>}
      {showLogs && <pre className="code max-h-40">{listener.logs.join('\n')}</pre>}
    </section>
  );
}
