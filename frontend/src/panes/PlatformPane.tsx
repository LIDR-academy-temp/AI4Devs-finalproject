import { useState } from 'react';
import type { Platform, Preflight } from '../api/types.ts';
import { ListenerCard } from './ListenerCard.tsx';

const EVENT_TYPES = [
  'account.updated', 'charge.dispute.created', 'charge.refunded', 'charge.succeeded', 'checkout.session.completed', 'checkout.session.expired',
  'customer.subscription.created', 'customer.subscription.deleted', 'customer.subscription.trial_will_end', 'customer.subscription.updated',
  'invoice.paid', 'invoice.payment_failed', 'payment_intent.payment_failed', 'payment_intent.processing', 'payment_intent.succeeded',
];
const CHECK_NAMES = { key: 'Sandbox key', listener: 'Stripe CLI listener', receiver: 'Receiver', events: 'Subscribed events' };

interface Props {
  platforms: Platform[];
  platform: Platform;
  preflight: Preflight | null;
  onSelect: (id: number) => void;
  onEdit: () => void;
  onEvents: (events: string[]) => void;
  onCheck: () => void;
  notify: (message: string) => void;
}

export function PlatformPane({ platforms, platform, preflight, onSelect, onEdit, onEvents, onCheck, notify }: Props) {
  const [search, setSearch] = useState('');
  const subscribed = new Set(platform.subscribedEvents);
  const types = [...new Set([...EVENT_TYPES, ...subscribed])].sort().filter((type) => type.includes(search.trim().toLowerCase()));

  function toggle(type: string) {
    const next = new Set(subscribed);
    if (!next.delete(type)) next.add(type);
    onEvents([...next]);
  }

  return (
    <section aria-label="Platform" className="space-y-4 border-line bg-surface/50 p-4 lg:col-span-3 lg:border-r">
      <label className="block"><span className="heading mb-2 block">Platform</span>
        <select value={platform.id} onChange={(e) => onSelect(Number(e.target.value))} className="field bg-obsidian py-2 text-sm font-medium">
          {platforms.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </label>

      <div className="card space-y-3">
        <dl className="space-y-3 text-xs">
          <div><dt className="label">Receiver URL</dt><dd className="font-mono break-all">{platform.receiverUrl}</dd></div>
          <div><dt className="label">Sandbox key</dt><dd className="font-mono">{platform.keyLast4 ? `•••• ${platform.keyLast4}` : 'Not set'}</dd></div>
          <div><dt className="label">Signing secret</dt><dd>{platform.secretSource === 'manual' ? 'Saved, hidden' : 'From the Stripe CLI'}</dd></div>
        </dl>
        <button type="button" className="btn" onClick={onEdit}>Edit platform</button>
      </div>

      <ListenerCard key={platform.id} platform={platform} onChange={onCheck} notify={notify} />

      <div className="card space-y-2.5" aria-live="polite">
        <div className="flex items-center justify-between">
          <h2 className="heading">Preflight</h2>
          <button type="button" className="btn" onClick={onCheck}>Check again</button>
        </div>
        {!preflight && <p className="text-xs text-slate-400">Checking…</p>}
        <ul className="space-y-2 text-xs">
          {preflight?.checks.map((check) => (
            <li key={check.name}>
              <span className={check.ok ? 'text-emerald-300' : 'text-amber-300'}>{check.ok ? '✓ Ready' : '! Not ready'}</span>
              {' · '}{CHECK_NAMES[check.name]}
              {check.hint && <p className="mt-0.5 text-slate-400">{check.hint}</p>}
            </li>
          ))}
        </ul>
      </div>

      <fieldset className="card">
        <legend className="sr-only">Subscribed events</legend>
        <div className="mb-2 flex items-center justify-between">
          <span className="heading">Subscribed events</span>
          <span className="font-mono text-xs text-indigo-300">{subscribed.size}</span>
        </div>
        <input type="search" aria-label="Filter events" placeholder="Filter events" value={search} onChange={(e) => setSearch(e.target.value)} className="field mb-2" />
        <div className="max-h-52 space-y-1 overflow-y-auto">
          {types.map((type) => (
            <label key={type} className="flex items-center gap-2 font-mono text-xs text-slate-300">
              <input type="checkbox" checked={subscribed.has(type)} onChange={() => toggle(type)} />{type}
            </label>
          ))}
          {types.length === 0 && <p className="text-xs text-slate-400">No event matches “{search}”.</p>}
        </div>
      </fieldset>
    </section>
  );
}
