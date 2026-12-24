import type { RunStatus } from '../api/types.ts';

const STYLES: Record<RunStatus, string> = {
  passed: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  failed: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
  error: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  queued: 'border-slate-600 bg-slate-500/10 text-slate-300',
  running: 'border-indigo-500/40 bg-indigo-500/10 text-indigo-300',
};

export function StatusBadge({ status }: { status: RunStatus }) {
  return <span className={`rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold uppercase ${STYLES[status]}`}>{status}</span>;
}
