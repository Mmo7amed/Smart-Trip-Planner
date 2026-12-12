import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { initialState, tripReducer } from './tripReducer'
import { loadTrip, saveTrip } from '../services/storage'
import { syncMutation } from '../services/api'

const TripContext = createContext(null)

export function TripProvider({ children }) {
  const [state, dispatch] = useReducer(tripReducer, initialState)
  const [toast, setToast] = useState('')
  const [conflict, setConflict] = useState(null)
  const [history, setHistory] = useState({ past: [], future: [] })
  const previousRef = useRef(null)
  const stateRef = useRef(state)
  stateRef.current = state

  useEffect(() => {
    let active = true
    loadTrip().then((saved) => {
      if (active && saved) dispatch({ type: 'HYDRATE', payload: { ...initialState, ...saved, hydrated: true } })
      else if (active) dispatch({ type: 'SET_HYDRATED' })
    })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!state.hydrated) return
    saveTrip(state)
  }, [state])

  const runAction = useCallback((action, syncId) => {
    const current = stateRef.current
    if (['ADD_ACTIVITY', 'UPDATE_ACTIVITY', 'DELETE_ACTIVITY', 'MOVE_ACTIVITY', 'ADD_DAY', 'UPDATE_DAY', 'ARCHIVE_DAY'].includes(action.type)) {
      setHistory((h) => ({ past: [...h.past.slice(-19), { days: current.days, activities: current.activities }], future: [] }))
    }
    dispatch(action)
    if (syncId) {
      const pending = [...new Set([...current.pending, syncId])]
      dispatch({ type: 'SET_PENDING', pending })
      syncMutation({ id: syncId, action }).then((result) => {
        if (result.status === 409) setConflict({ action, server: result.server })
        else if (!result.ok) {
          setToast('Could not save this change. Please try again.')
          if (previousRef.current) dispatch({ type: 'HYDRATE', payload: previousRef.current })
        } else dispatch({ type: 'MARK_SYNCED', id: syncId })
      }).catch(() => setToast('Offline: your change is saved on this device.'))
    }
  }, [])

  const undo = useCallback(() => {
    setHistory((h) => {
      if (!h.past.length) return h
      const previous = h.past[h.past.length - 1]
      const now = { days: stateRef.current.days, activities: stateRef.current.activities }
      dispatch({ type: 'HYDRATE', payload: { ...stateRef.current, ...previous, hydrated: true } })
      return { past: h.past.slice(0, -1), future: [...h.future, now] }
    })
  }, [])
  const redo = useCallback(() => {
    setHistory((h) => {
      if (!h.future.length) return h
      const next = h.future[h.future.length - 1]
      const now = { days: stateRef.current.days, activities: stateRef.current.activities }
      dispatch({ type: 'HYDRATE', payload: { ...stateRef.current, ...next, hydrated: true } })
      return { past: [...h.past, now], future: h.future.slice(0, -1) }
    })
  }, [])

  const flushPending = useCallback(async () => {
    const pending = [...stateRef.current.pending]
    for (const id of pending) {
      try {
        const result = await syncMutation({ id, action: { type: 'SYNC_PENDING' } })
        if (result.ok) dispatch({ type: 'MARK_SYNCED', id })
      } catch { /* keep queued while offline */ }
    }
  }, [])

  useEffect(() => {
    const online = () => flushPending()
    window.addEventListener('online', online)
    const timer = window.setInterval(flushPending, 45000)
    return () => { window.removeEventListener('online', online); window.clearInterval(timer) }
  }, [flushPending])

  const value = useMemo(() => ({
    state, dispatch, runAction, toast, setToast, conflict, setConflict, undo, redo,
    canUndo: history.past.length > 0, canRedo: history.future.length > 0,
  }), [state, runAction, toast, conflict, undo, redo, history])
  return <TripContext.Provider value={value}>{children}</TripContext.Provider>
}

export function useTrip() {
  const value = useContext(TripContext)
  if (!value) throw new Error('useTrip must be used inside TripProvider')
  return value
}
