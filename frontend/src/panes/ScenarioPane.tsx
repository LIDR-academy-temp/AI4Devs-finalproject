import { useState } from 'react';
import { CATEGORIES } from '../categories.ts';
import { StatusBadge } from '../components/StatusBadge.tsx';
import type { Category, Overrides, Scenario } from '../api/types.ts';

/** Documented in docs.stripe.com/testing. */
const PAYMENT_METHODS = [
  ['pm_card_visa', 'Visa, succeeds'], ['pm_card_visa_chargeDeclinedInsufficientFunds', 'Insufficient funds'], ['pm_card_authenticationRequired', 'Requires 3D Secure'],
  ['pm_card_createDispute', 'Succeeds, then disputed'], ['pm_card_chargeCustomerFail', 'Saves, then fails'], ['pm_usBankAccount_success', 'ACH, succeeds'],
] as const;
const SOURCES = { fixture: 'Fixture', sandbox: 'Sandbox', clock: 'Test clock' };

interface Props {
  scenarios: Scenario[];
  selected: Scenario;
  onSelect: (id: string) => void;
  onRun: (overrides: Overrides) => void;
  onRunAll: () => void;
}

export function ScenarioPane({ scenarios, selected, onSelect, onRun, onRunAll }: Props) {
  const inCategory = (category: Category) => scenarios.filter((s) => s.category === category);
  return (
    <section aria-label="Scenario" className="space-y-4 border-line p-4 lg:col-span-5 lg:border-r">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Category">
        {CATEGORIES.map(([id, name]) => (
          <button key={id} type="button" aria-pressed={selected.category === id} onClick={() => onSelect(inCategory(id)[0]!.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${selected.category === id ? 'bg-blurple text-white' : 'bg-surface text-slate-300 hover:bg-slate-800'}`}>
            {name} {inCategory(id).length}
          </button>
        ))}
      </div>

      <ul className="space-y-2">
        {inCategory(selected.category).map((s) => (
          <li key={s.id}>
            <button type="button" aria-pressed={s.id === selected.id} onClick={() => onSelect(s.id)}
              className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left ${s.id === selected.id ? 'border-blurple bg-blurple/10' : 'border-line bg-surface hover:border-slate-600'}`}>
              <span><span className="block text-sm font-medium text-white">{s.name}</span>
                <span className="font-mono text-xs text-slate-400">{s.id} · {SOURCES[s.sourceType]}</span></span>
              {s.lastRun && <StatusBadge status={s.lastRun.status} />}
            </button>
          </li>
        ))}
      </ul>

      <ScenarioEditor key={selected.id} scenario={selected} onRun={onRun} onRunAll={onRunAll} />
    </section>
  );
}

function ScenarioEditor({ scenario, onRun, onRunAll }: { scenario: Scenario; onRun: (overrides: Overrides) => void; onRunAll: () => void }) {
  const { source, delivery, expectations, limitation } = scenario.definition;
  const initial = JSON.stringify(source.data, null, 2);
  const [text, setText] = useState(initial);
  const { data, problem } = parseData(text);
  const [startDate, setStartDate] = useState(source.startDate ?? '');
  const [days, setDays] = useState(String(source.advanceDays ?? ''));
  const usesClock = source.advanceDays !== undefined;
  const badDays = usesClock && !(Number.isInteger(Number(days)) && Number(days) >= 1 && Number(days) <= 365);
  const overrides: Overrides = { data, ...(usesClock && { clock: { advanceDays: Number(days), ...(startDate && { startDate }) } }) };
  const status = expectations.find((e) => e.type === 'response_status')?.anyOf?.join(' or ');

  return (
    <div className="card space-y-3 bg-surface">
      <div>
        <h2 className="text-sm font-semibold text-white">{scenario.name}</h2>
        <p className="mt-1 text-xs text-slate-400">
          The receiver must answer <strong className="font-mono text-slate-200">{status}</strong>. Signature: {delivery.signature}.
          {delivery.copies > 1 && ` Copies: ${delivery.copies}.`}{delivery.order === 'reverse' && ' Order: reversed.'}{delivery.delayMs > 0 && ` Delay: ${delivery.delayMs / 1000} s.`}
        </p>
        {limitation && <p className="mt-1 text-xs text-slate-400">Known limit: {limitation}</p>}
      </div>

      {usesClock && (
        <fieldset className="grid grid-cols-2 gap-3">
          <legend className="heading mb-1.5">Test clock</legend>
          <label><span className="label">Start date, today if empty</span>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="field" /></label>
          <label><span className="label">Days to advance, 1 to 365</span>
            <input type="number" min={1} max={365} value={days} onChange={(e) => setDays(e.target.value)} aria-invalid={badDays} className={`field ${badDays ? 'border-rose-500' : ''}`} /></label>
        </fieldset>
      )}

      {'payment_method' in source.data && (
        <label className="block"><span className="label">Test payment method</span>
          <select className="field" disabled={problem !== null} value={String((data as Record<string, unknown> | null)?.payment_method ?? '')}
            onChange={(e) => setText(JSON.stringify({ ...(data as object), payment_method: e.target.value }, null, 2))}>
            {!PAYMENT_METHODS.some(([id]) => id === (data as Record<string, unknown> | null)?.payment_method) && <option value={String((data as Record<string, unknown> | null)?.payment_method ?? '')}>Written in the JSON</option>}
            {PAYMENT_METHODS.map(([id, name]) => <option key={id} value={id}>{name} · {id}</option>)}
          </select></label>
      )}

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="test-data" className="heading">Test data (JSON)</label>
          <div className="flex gap-1.5">
            <button type="button" className="btn" disabled={problem !== null} onClick={() => setText(JSON.stringify(data, null, 2))}>Format</button>
            <button type="button" className="btn" onClick={() => { setText(initial); setStartDate(source.startDate ?? ''); setDays(String(source.advanceDays ?? '')); }}>Reset</button>
          </div>
        </div>
        <textarea id="test-data" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} rows={5}
          aria-invalid={problem !== null} aria-describedby="test-data-problem"
          className={`field bg-obsidian font-mono ${problem ? 'border-rose-500' : ''}`} />
        <p id="test-data-problem" role="status" className="text-xs text-rose-300">{problem}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-primary flex-1" disabled={problem !== null || badDays} onClick={() => onRun(overrides)}>Run scenario</button>
        <button type="button" className="btn" onClick={onRunAll}>Run all in category</button>
      </div>
    </div>
  );
}

function parseData(text: string): { data: unknown; problem: string | null } {
  try {
    const data: unknown = JSON.parse(text);
    if (data === null || typeof data !== 'object' || Array.isArray(data)) return { data: null, problem: 'Write a JSON object: { … }' };
    return { data, problem: null };
  } catch (error) {
    const position = /position (\d+)/.exec(String(error))?.[1];
    const line = text.slice(0, position === undefined ? text.length : Number(position)).split('\n').length;
    return { data: null, problem: `Invalid JSON, line ${line}` };
  }
}
