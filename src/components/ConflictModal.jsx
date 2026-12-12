import { useEffect, useRef } from 'react'
export default function ConflictModal({ conflict, onKeep, onUseServer, onClose }) {
  const ref = useRef(null)
  useEffect(() => { ref.current?.focus() }, [conflict])
  if (!conflict) return null
  return <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4"><section role="dialog" aria-modal="true" aria-labelledby="conflict-title" className="surface w-full max-w-lg rounded-2xl border bg-white p-6 shadow-xl">
    <h2 id="conflict-title" className="text-lg font-bold">Version conflict</h2><p className="muted mt-1 text-sm">The server has a different version. Choose which version to keep.</p>
    <div className="my-4 grid grid-cols-2 gap-3"><div className="rounded-xl bg-blue-50 p-3 text-sm"><b>Local draft</b><p className="mt-2">Your latest changes on this device.</p></div><div className="rounded-xl bg-amber-50 p-3 text-sm"><b>Server version</b><p className="mt-2">The latest version received from the server.</p></div></div>
    <div className="flex flex-wrap justify-end gap-2"><button onClick={onClose} className="rounded-lg border px-3 py-2 text-sm">Cancel</button><button onClick={onUseServer} className="rounded-lg border px-3 py-2 text-sm">Use Server Version</button><button ref={ref} onClick={onKeep} className="rounded-lg bg-blue-600 px-3 py-2 text-sm text-white">Keep My Version</button></div>
  </section></div>
}
