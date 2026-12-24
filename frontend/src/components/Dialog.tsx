import { useEffect, useRef, type ReactNode } from 'react';

/** The native dialog keeps the focus inside and closes with Escape. */
export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []);
  return (
    <dialog ref={ref} onClose={onClose} aria-label={title} className="m-auto w-full max-w-2xl rounded-2xl border border-line bg-surface p-5 text-slate-200">
      <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
        <h2 className="font-bold text-white">{title}</h2>
        <button type="button" className="btn" onClick={() => ref.current?.close()}>Close</button>
      </div>
      {children}
    </dialog>
  );
}
