import { useEffect, useRef } from 'react'
import { formatDuration, formatMoney } from '../utils/helpers'
export default function ActivityDetailModal({ activity, onClose, onEdit }) {
  const closeRef = useRef(null)
  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  if (!activity) return null
  return <div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/40 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
    <section role="dialog" aria-modal="true" aria-labelledby="activity-detail-title" className="surface w-full max-w-md rounded-2xl border bg-white p-6 shadow-xl">
      <div className="flex justify-between"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{activity.category}</span><button ref={closeRef} onClick={onClose} aria-label="Close details">✕</button></div>
      <h2 id="activity-detail-title" className="mt-4 text-xl font-bold">{activity.title}</h2><p className="muted my-3 text-sm">{activity.notes || 'No description.'}</p>
      <p className="text-sm">Duration: <b>{formatDuration(activity.duration)}</b></p><p className="mt-1 text-sm">Estimated cost: <b>{formatMoney(activity.cost, 'LE')}</b></p>
      <button onClick={onEdit} className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white">Edit activity</button>
    </section>
  </div>
}
