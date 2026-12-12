import { useEffect, useRef } from 'react'
export default function ConfirmDialog({ open, title, message, onConfirm, onCancel }) {
  const ref = useRef(null)
  useEffect(() => { if (open) ref.current?.focus() }, [open])
  if (!open) return null
  return <div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/40 p-4" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
    <section role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" className="surface w-full max-w-sm rounded-2xl border bg-white p-6 shadow-xl">
      <h2 id="confirm-title" className="text-lg font-bold">{title}</h2><p className="muted my-3 text-sm">{message}</p>
      <div className="flex justify-end gap-2"><button onClick={onCancel} className="rounded-lg border px-3 py-2 text-sm">Cancel</button><button ref={ref} onClick={onConfirm} className="rounded-lg bg-red-600 px-3 py-2 text-sm text-white">Confirm</button></div>
    </section>
  </div>
}
