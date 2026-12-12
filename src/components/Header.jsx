import { Plane, Moon, Sun, Undo2, Redo2 } from 'lucide-react'
import { useTrip } from '../context/TripProvider'
import { formatMoney } from '../utils/helpers'
export default function Header() {
  const { state, runAction, undo, redo, canUndo, canRedo } = useTrip()
  const spent = state.activities.reduce((s, a) => s + Number(a.cost || 0), 0)
  return <header className="surface border-b bg-white">
    <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
      <div className="flex items-center gap-3"><div className="rounded-xl bg-blue-600 p-2 text-white"><Plane size={21}/></div><div><h1 className="text-lg font-bold tracking-tight">Triply</h1><p className="muted text-xs">Your trip, beautifully planned</p></div></div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700"><span className="muted">Trip spend </span><b>{formatMoney(spent, state.trip.currency)}</b><span className="muted"> / {formatMoney(state.trip.budget, state.trip.currency)}</span></div>
        <button title="Undo (Ctrl/Cmd+Z)" disabled={!canUndo} onClick={undo} className="rounded-lg border p-2 disabled:opacity-30"><Undo2 size={17}/></button>
        <button title="Redo (Ctrl/Cmd+Y)" disabled={!canRedo} onClick={redo} className="rounded-lg border p-2 disabled:opacity-30"><Redo2 size={17}/></button>
        <button title="Toggle theme" onClick={() => runAction({ type: 'UPDATE_TRIP', payload: { theme: state.trip.theme === 'dark' ? 'light' : 'dark' } })} className="rounded-lg border p-2">{state.trip.theme === 'dark' ? <Sun size={17}/> : <Moon size={17}/>}</button>
      </div>
    </div>
  </header>
}
