import { useMemo, useState } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { MoreHorizontal } from 'lucide-react'
import ActivityCard from './ActivityCard'
import InlineEditor from './InlineEditor'
import { formatDuration, formatMoney, getRollup } from '../utils/helpers'

export default function DayColumn({ day, activities, currency, onRename, onArchive, onView, onEdit, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [visibleCount, setVisibleCount] = useState(30)
  const { isOver, setNodeRef } = useDroppable({ id: day.id })
  const totals = useMemo(() => getRollup(activities), [activities])
  return <section ref={setNodeRef} className={`surface min-h-64 w-full rounded-2xl border bg-white p-3 transition ${isOver ? 'border-blue-500 bg-blue-50/60 ring-2 ring-blue-200' : 'border-slate-200'}`}>
    <div className="mb-3 flex items-start justify-between gap-2">
      <div className="min-w-0 flex-1">{editing ? <InlineEditor value={day.title} onSave={(v) => { onRename(v); setEditing(false) }} onCancel={() => setEditing(false)}/> : <><h3 className="truncate font-bold">{day.title}</h3><p className="muted mt-1 text-xs">{activities.length} activities · {formatDuration(totals.duration)} · {formatMoney(totals.cost, currency)}</p></>}</div>
      <div className="group relative"><button aria-label={`Options for ${day.title}`} className="rounded-lg p-1.5 hover:bg-slate-100"><MoreHorizontal size={17}/></button><div className="invisible absolute right-0 top-8 z-20 w-32 rounded-lg border bg-white p-1 text-xs shadow-lg group-focus-within:visible group-hover:visible"><button onClick={() => setEditing(true)} className="block w-full rounded px-2 py-2 text-left hover:bg-slate-100">Rename</button><button onClick={onArchive} className="block w-full rounded px-2 py-2 text-left text-red-600 hover:bg-red-50">Archive</button></div></div>
    </div>
    {totals.duration > 720 && <p role="status" aria-live="polite" className="mb-3 rounded-lg bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-800">⚠ Overpacked Day — more than 12 hours</p>}
    <div className="max-h-[680px] space-y-2 overflow-y-auto" onScroll={(e) => { if (e.currentTarget.scrollTop + e.currentTarget.clientHeight >= e.currentTarget.scrollHeight - 80) setVisibleCount((n) => Math.min(activities.length, n + 20)) }} aria-label={`${day.title} activity list`}>{activities.slice(0, activities.length > 30 ? visibleCount : activities.length).map((a) => <ActivityCard key={a.id} activity={a} currency={currency} onView={() => onView(a)} onEdit={() => onEdit(a)} onDelete={() => onDelete(a)}/>)}
      {activities.length > 30 && visibleCount < activities.length && <button onClick={() => setVisibleCount((n) => Math.min(activities.length, n + 20))} className="w-full rounded-lg border px-3 py-2 text-xs">Load more activities ({activities.length - visibleCount} remaining)</button>}
      {activities.length === 0 && <div className="rounded-xl border border-dashed p-6 text-center text-xs text-slate-400">Drop activities here or add a new one.</div>}
    </div>
  </section>
}
