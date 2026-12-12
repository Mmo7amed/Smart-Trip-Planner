import { Search, Plus } from 'lucide-react'
import { CATEGORIES, formatMoney } from '../utils/helpers'
import { useTrip } from '../context/TripProvider'
import { createSeedActivities } from '../utils/seedData'
export default function Toolbar({ query, setQuery, tag, setTag, onAdd, onAddDay }) {
  const { state, runAction } = useTrip()
  const total = state.activities.reduce((s, a) => s + Number(a.cost || 0), 0)
  return <section className="surface mb-6 rounded-2xl border bg-white p-4 shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="muted text-xs font-semibold uppercase tracking-wider">Trip overview</p><h2 className="mt-1 text-xl font-bold">{state.trip.name}</h2><p className="muted mt-1 text-sm">{state.activities.length} activities · {formatMoney(total, state.trip.currency)} spent</p></div>
      <div className="flex flex-wrap items-center gap-2"><label className="text-xs muted">Budget</label><input aria-label="Trip budget" type="number" min="0" value={state.trip.budget} onChange={(e) => runAction({ type: 'UPDATE_TRIP', payload: { budget: Number(e.target.value) } })} className="w-28 rounded-lg border px-2 py-2 text-sm"/><select aria-label="Display currency" value={state.trip.currency} onChange={(e) => runAction({ type: 'UPDATE_TRIP', payload: { currency: e.target.value } })} className="rounded-lg border px-2 py-2 text-sm"><option value="LE">L.E.</option><option value="USD">USD</option><option value="EUR">EUR</option></select></div>
    </div>
    <div className="mt-4 flex flex-wrap gap-2">
      <div className="relative min-w-[190px] flex-1"><Search size={16} className="absolute left-3 top-3 muted"/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search activities..." aria-label="Search activities" className="w-full rounded-xl border py-2.5 pl-9 pr-3 text-sm"/></div>
      <select value={tag} onChange={(e) => setTag(e.target.value)} aria-label="Filter by category" className="rounded-xl border px-3 text-sm"><option value="All">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
      <button onClick={onAddDay} className="rounded-xl border px-3 py-2 text-sm font-medium">+ Add day</button>
      <button onClick={() => runAction({ type: 'ADD_MANY_ACTIVITIES', activities: createSeedActivities(state.days.filter((d) => !d.archived).map((d) => d.id)) })} className="rounded-xl border px-3 py-2 text-sm">Seed 520</button>
      <button onClick={onAdd} className="flex items-center gap-1 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"><Plus size={16}/> Activity</button>
    </div>
  </section>
}
