import { useState, type FormEvent } from 'react';
import { api, messageOf } from '../api/client.ts';
import type { DunningOutcome, Platform, PlatformInput } from '../api/types.ts';
import { Dialog } from './Dialog.tsx';

const DEFAULT_EVENTS = ['payment_intent.succeeded', 'payment_intent.payment_failed', 'invoice.paid'];

interface Props {
  /** Null creates a new platform. */
  platform: Platform | null;
  onSaved: (platform: Platform) => void;
  onClose: () => void;
}

export function PlatformDialog({ platform, onSaved, onClose }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState(platform?.secretSource ?? 'manual');
  const [remote, setRemote] = useState(platform?.allowRemote ?? false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? '').trim();
    const input: PlatformInput = { name: text('name'), receiverUrl: text('receiverUrl'), allowRemote: remote, secretSource: source };
    if (text('apiKey')) input.apiKey = text('apiKey');
    if (source === 'manual' && text('signingSecret')) input.signingSecret = text('signingSecret');
    input.dunningOutcome = text('dunningOutcome') as DunningOutcome;
    try {
      onSaved(platform ? await api.updatePlatform(platform.id, input) : await api.createPlatform({ ...input, subscribedEvents: DEFAULT_EVENTS }));
    } catch (failure) {
      setError(messageOf(failure));
    }
  }

  const keep = platform ? 'Leave empty to keep the current one' : '';
  return (
    <Dialog title={platform ? `Edit ${platform.name}` : 'New platform'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3" autoComplete="off">
        <label className="block"><span className="label">Name</span>
          <input name="name" required defaultValue={platform?.name} className="field" placeholder="Core Billing" /></label>
        <label className="block"><span className="label">Receiver URL</span>
          <input name="receiverUrl" type="url" required defaultValue={platform?.receiverUrl} className="field font-mono" placeholder="http://localhost:8080/webhooks/stripe" /></label>
        <label className="flex items-start gap-2 text-xs text-slate-300">
          <input type="checkbox" checked={remote} onChange={(e) => setRemote(e.target.checked)} className="mt-0.5" />
          The receiver is on another machine, uses HTTPS and is not a production environment</label>
        <fieldset className="space-y-1.5 text-xs text-slate-300">
          <legend className="label">Which signing secret does your receiver use?</legend>
          <label className="flex items-center gap-2"><input type="radio" name="source" checked={source === 'manual'} onChange={() => setSource('manual')} />Its own, for example the one of an endpoint in Stripe</label>
          <label className="flex items-center gap-2"><input type="radio" name="source" checked={source === 'cli'} onChange={() => setSource('cli')} />
            <span>The one of the Stripe CLI, printed by <code>stripe listen --print-secret</code></span></label>
        </fieldset>
        {source === 'manual' && <label className="block"><span className="label">Signing secret (whsec_…). {keep}</span>
          <input name="signingSecret" type="password" className="field font-mono" autoComplete="new-password" required={platform?.secretSource !== 'manual'} /></label>}
        <label className="block"><span className="label">Sandbox key, optional (sk_test_… or rk_test_…). {keep}</span>
          <input name="apiKey" type="password" className="field font-mono" autoComplete="new-password" /></label>
        <label className="block"><span className="label">After the last failed retry of a renewal, the account leaves the subscription</span>
          <select name="dunningOutcome" defaultValue={platform?.dunningOutcome ?? 'canceled'} className="field">
            <option value="canceled">Canceled</option><option value="unpaid">Unpaid</option><option value="past_due">Past due</option>
          </select></label>
        {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
        <div className="flex justify-end"><button className="btn-primary">Save platform</button></div>
      </form>
    </Dialog>
  );
}
