export const initialState = {
  trip: { name: 'Summer in Italy', budget: 2500, currency: 'LE', theme: 'light' },
  days: [
    { id: crypto.randomUUID(), title: 'Day 1 · Arrival', archived: false, lastModifiedAt: Date.now(), version: 1 },
    { id: crypto.randomUUID(), title: 'Day 2 · Explore', archived: false, lastModifiedAt: Date.now(), version: 1 },
    { id: crypto.randomUUID(), title: 'Unscheduled Ideas', archived: false, lastModifiedAt: Date.now(), version: 1 },
  ],
  activities: [
    { id: crypto.randomUUID(), dayId: null, title: 'Airport transfer', notes: 'Ride from the airport to the hotel.', duration: 60, cost: 350, category: 'Transit', lastModifiedAt: Date.now(), version: 1 },
    { id: crypto.randomUUID(), dayId: null, title: 'Hotel check-in', notes: 'Leave bags and get settled.', duration: 45, cost: 0, category: 'Hotel', lastModifiedAt: Date.now(), version: 1 },
    { id: crypto.randomUUID(), dayId: null, title: 'Visit the city center', notes: 'Walk around and take photos.', duration: 180, cost: 250, category: 'Sightseeing', lastModifiedAt: Date.now(), version: 1 },
  ],
  pending: [],
  hydrated: false,
}

export function tripReducer(state, action) {
  const stamp = Date.now()
  switch (action.type) {
    case 'HYDRATE':
      return { ...action.payload, hydrated: true }
    case 'SET_HYDRATED':
      return { ...state, hydrated: true }
    case 'UPDATE_TRIP':
      return { ...state, trip: { ...state.trip, ...action.payload } }
    case 'ADD_DAY':
      return { ...state, days: [...state.days, { id: crypto.randomUUID(), title: action.title, archived: false, lastModifiedAt: stamp, version: 1 }] }
    case 'UPDATE_DAY':
      return { ...state, days: state.days.map((d) => d.id === action.id ? { ...d, ...action.payload, lastModifiedAt: stamp, version: d.version + 1 } : d) }
    case 'ARCHIVE_DAY':
      return { ...state, days: state.days.map((d) => d.id === action.id ? { ...d, archived: true, lastModifiedAt: stamp, version: d.version + 1 } : d) }
    case 'ADD_MANY_ACTIVITIES':
      return { ...state, activities: [...state.activities, ...action.activities] }
    case 'ADD_ACTIVITY':
      return { ...state, activities: [...state.activities, { ...action.activity, id: crypto.randomUUID(), lastModifiedAt: stamp, version: 1 }] }
    case 'UPDATE_ACTIVITY':
      return { ...state, activities: state.activities.map((a) => a.id === action.id ? { ...a, ...action.payload, lastModifiedAt: stamp, version: a.version + 1 } : a) }
    case 'DELETE_ACTIVITY':
      return { ...state, activities: state.activities.filter((a) => a.id !== action.id) }
    case 'MOVE_ACTIVITY':
      return { ...state, activities: state.activities.map((a) => a.id === action.id ? { ...a, dayId: action.dayId, lastModifiedAt: stamp, version: a.version + 1 } : a) }
    case 'REORDER_ACTIVITY': {
      const list = [...state.activities]
      const from = list.findIndex((a) => a.id === action.activeId)
      const to = list.findIndex((a) => a.id === action.overId)
      if (from < 0 || to < 0) return state
      const [item] = list.splice(from, 1)
      list.splice(to, 0, item)
      return { ...state, activities: list }
    }
    case 'SET_PENDING':
      return { ...state, pending: action.pending }
    case 'MARK_SYNCED':
      return { ...state, pending: state.pending.filter((id) => id !== action.id) }
    default:
      return state
  }
}
