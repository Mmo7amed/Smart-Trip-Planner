import { memo } from 'react'
import { Clock3, MapPin, Pencil, Trash2 } from 'lucide-react'
import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { formatDuration, formatMoney } from '../utils/helpers'

function ActivityCard({ activity, currency, onView, onEdit, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: activity.id, data: { activityId: activity.id } })
  const style = { transform: CSS.Translate.toString(transform), opacity: isDragging ? 0.45 : 1 }
  return <article ref={setNodeRef} style={style} className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
    <div className="flex items-start justify-between gap-2">
      <button {...listeners} {...attributes} aria-label={`Drag ${activity.title}`} className="min-w-0 flex-1 cursor-grab text-left" onClick={onView}>
        <span className="mb-1 inline-block rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">{activity.category}</span>
        <h4 className="font-semibold text-slate-800">{activity.title}</h4>
        <p className="muted mt-1 line-clamp-2 text-xs">{activity.notes || 'No description added.'}</p>
      </button>
      <div className="flex gap-1"><button aria-label={`Edit ${activity.title}`} onClick={onEdit} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100"><Pencil size={14}/></button><button aria-label={`Delete ${activity.title}`} onClick={onDelete} className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"><Trash2 size={14}/></button></div>
    </div>
    <div className="mt-3 flex items-center justify-between border-t pt-2 text-xs text-slate-500"><span className="flex items-center gap-1"><Clock3 size={13}/>{formatDuration(Number(activity.duration))}</span><span className="font-semibold text-slate-700">{formatMoney(activity.cost, currency)}</span></div>
  </article>
}
export default memo(ActivityCard)
