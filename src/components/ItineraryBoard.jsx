import { DndContext, closestCenter } from '@dnd-kit/core'
import DayColumn from './DayColumn'
export default function ItineraryBoard({ days, activities, currency, onMove, onRename, onArchive, onView, onEdit, onDelete }) {
  function handleDragEnd(event) {
    const { active, over } = event
    if (!over) return
    const activityId = active.id
    const target = over.id
    if (days.some((d) => d.id === target)) onMove(activityId, target)
    else {
      const targetActivity = activities.find((a) => a.id === target)
      if (targetActivity) onMove(activityId, targetActivity.dayId)
    }
  }
  return <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">{days.map((day) => <DayColumn key={day.id} day={day} currency={currency} activities={activities.filter((a) => a.dayId === day.id)} onRename={(title) => onRename(day.id, title)} onArchive={() => onArchive(day.id)} onView={onView} onEdit={onEdit} onDelete={onDelete}/>)}</div>
  </DndContext>
}
