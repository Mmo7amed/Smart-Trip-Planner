
import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'

import { useTrip } from './context/TripProvider'
import Header from './components/Header'
import Toolbar from './components/Toolbar'
import ItineraryBoard from './components/ItineraryBoard'
import ConfirmDialog from './components/ConfirmDialog'
import Toast from './components/Toast'
import { validateActivity } from './utils/validators'

const ActivityDetailModal = lazy(
  () => import('./components/ActivityDetailModal'),
)

const ConflictModal = lazy(
  () => import('./components/ConflictModal'),
)

const blankActivity = {
  title: '',
  notes: '',
  duration: 60,
  cost: 0,
  category: 'Sightseeing',
  dayId: '',
}

function ActivityForm({
  value,
  onChange,
  onSubmit,
  onCancel,
  days,
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <label className="block text-sm font-medium">
        Title
        <input
          required
          value={value.title}
          onChange={(e) =>
            onChange({ ...value, title: e.target.value })
          }
          className="mt-1 w-full rounded-lg border px-3 py-2"
        />
      </label>

      <label className="block text-sm font-medium">
        Notes / Description
        <textarea
          value={value.notes}
          onChange={(e) =>
            onChange({ ...value, notes: e.target.value })
          }
          rows="3"
          className="mt-1 w-full rounded-lg border px-3 py-2"
        />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm font-medium">
          Duration (minutes)
          <input
            type="number"
            min="1"
            required
            value={value.duration}
            onChange={(e) =>
              onChange({
                ...value,
                duration: Number(e.target.value),
              })
            }
            className="mt-1 w-full rounded-lg border px-3 py-2"
          />
        </label>

        <label className="text-sm font-medium">
          Estimated cost
          <input
            type="number"
            min="0"
            step="0.01"
            value={value.cost}
            onChange={(e) =>
              onChange({
                ...value,
                cost: Number(e.target.value),
              })
            }
            className="mt-1 w-full rounded-lg border px-3 py-2"
          />
        </label>
      </div>

      <label className="block text-sm font-medium">
        Category
        <select
          value={value.category}
          onChange={(e) =>
            onChange({
              ...value,
              category: e.target.value,
            })
          }
          className="mt-1 w-full rounded-lg border px-3 py-2"
        >
          {[
            'Transit',
            'Food',
            'Sightseeing',
            'Hotel',
            'Other',
          ].map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </label>

      <label className="block text-sm font-medium">
        Day
        <select
          value={value.dayId}
          onChange={(e) =>
            onChange({
              ...value,
              dayId: e.target.value,
            })
          }
          className="mt-1 w-full rounded-lg border px-3 py-2"
        >
          <option value="">Unscheduled</option>

          {days.map((day) => (
            <option key={day.id} value={day.id}>
              {day.title}
            </option>
          ))}
        </select>
      </label>

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border px-4 py-2 text-sm"
        >
          Cancel
        </button>

        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white"
        >
          Save activity
        </button>
      </div>
    </form>
  )
}

export default function App() {
  const {
    state,
    runAction,
    toast,
    setToast,
    conflict,
    setConflict,
    undo,
    redo,
  } = useTrip()

  const [query, setQuery] = useState(
    () => new URLSearchParams(location.search).get('q') || '',
  )

  const [tag, setTag] = useState(
    () => new URLSearchParams(location.search).get('tag') || 'All',
  )

  const [modal, setModal] = useState(false)
  const [dayModal, setDayModal] = useState(false)
  const [dayName, setDayName] = useState('')

  const [form, setForm] = useState(blankActivity)
  const [editingId, setEditingId] = useState(null)
  const [viewing, setViewing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const params = new URLSearchParams(location.search)

    query ? params.set('q', query) : params.delete('q')
    tag !== 'All' ? params.set('tag', tag) : params.delete('tag')

    const next = params.toString()

    history.replaceState(
      null,
      '',
      next ? `?${next}` : location.pathname,
    )
  }, [query, tag])

  useEffect(() => {
    const onPop = () => {
      const params = new URLSearchParams(location.search)

      setQuery(params.get('q') || '')
      setTag(params.get('tag') || 'All')
    }

    window.addEventListener('popstate', onPop)

    return () => {
      window.removeEventListener('popstate', onPop)
    }
  }, [])

  const visibleDays = useMemo(
    () => state.days.filter((day) => !day.archived),
    [state.days],
  )

  const filtered = useMemo(
    () =>
      state.activities.filter(
        (activity) =>
          (!query ||
            `${activity.title} ${activity.notes}`
              .toLowerCase()
              .includes(query.toLowerCase())) &&
          (tag === 'All' || activity.category === tag),
      ),
    [state.activities, query, tag],
  )

  const openNew = useCallback(() => {
    setEditingId(null)

    setForm({
      ...blankActivity,
      dayId: visibleDays[0]?.id || '',
    })

    setError('')
    setModal(true)
  }, [visibleDays])

  useEffect(() => {
    const onKey = (e) => {
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(
        document.activeElement?.tagName,
      )

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !typing) {
        e.preventDefault()
        undo()
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y' && !typing) {
        e.preventDefault()
        redo()
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n' && !typing) {
        e.preventDefault()
        openNew()
      }
    }

    window.addEventListener('keydown', onKey)

    return () => {
      window.removeEventListener('keydown', onKey)
    }
  }, [undo, redo, openNew])

  useEffect(() => {
    document.documentElement.classList.toggle(
      'dark',
      state.trip.theme === 'dark',
    )

    return () => {
      document.documentElement.classList.remove('dark')
    }
  }, [state.trip.theme])

  function saveActivity(e) {
    e.preventDefault()

    const message = validateActivity(form)

    if (message) {
      setError(message)
      return
    }

    const activity = {
      ...form,
      duration: Number(form.duration),
      cost: Number(form.cost),
      dayId: form.dayId || null,
    }

    const id = editingId || crypto.randomUUID()

    if (editingId) {
      runAction(
        {
          type: 'UPDATE_ACTIVITY',
          id: editingId,
          payload: activity,
        },
        id,
      )
    } else {
      runAction(
        {
          type: 'ADD_ACTIVITY',
          activity,
        },
        id,
      )
    }

    setModal(false)
    setForm(blankActivity)
    setEditingId(null)
    setError('')
  }

  function editActivity(activity) {
    setEditingId(activity.id)
    setForm({
      ...activity,
      dayId: activity.dayId || '',
    })
    setModal(true)
    setViewing(null)
  }

  // Open the Create Day modal
  function addDay() {
    setDayName('')
    setDayModal(true)
  }

  // Save the new day
  function submitNewDay(e) {
    e.preventDefault()

    if (!dayName.trim()) return

    runAction(
      {
        type: 'ADD_DAY',
        title: dayName.trim(),
      },
      crypto.randomUUID(),
    )

    setDayName('')
    setDayModal(false)
  }

  function archiveDay(id) {
    runAction(
      {
        type: 'ARCHIVE_DAY',
        id,
      },
      id,
    )
  }

  if (!state.hydrated) {
    return (
      <main className="mx-auto max-w-7xl animate-pulse p-6">
        <div className="mb-6 h-16 rounded-2xl bg-slate-200" />
        <div className="h-36 rounded-2xl bg-slate-200" />

        <p className="mt-4 text-sm text-slate-500">
          Loading your saved trip...
        </p>
      </main>
    )
  }

  return (
    <div className="min-h-screen">
      <Header />

      <main className="mx-auto max-w-7xl px-5 py-7">
        <Toolbar
          query={query}
          setQuery={setQuery}
          tag={tag}
          setTag={setTag}
          onAdd={openNew}
          onAddDay={addDay}
        />

        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold">Your itinerary</h2>

          <span
            className="muted text-xs"
            aria-live="polite"
          >
            {filtered.length} matching activities
          </span>
        </div>

        {visibleDays.length === 0 ? (
          <div className="surface rounded-2xl border bg-white p-10 text-center">
            <h3 className="font-bold">No itinerary days yet</h3>

            <button
              onClick={addDay}
              className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white"
            >
              Add your first day
            </button>
          </div>
        ) : (
          <ItineraryBoard
            days={visibleDays}
            activities={filtered}
            currency={state.trip.currency}
            onMove={(id, dayId) =>
              runAction(
                {
                  type: 'MOVE_ACTIVITY',
                  id,
                  dayId,
                },
                id,
              )
            }
            onRename={(id, title) =>
              runAction(
                {
                  type: 'UPDATE_DAY',
                  id,
                  payload: { title },
                },
                id,
              )
            }
            onArchive={archiveDay}
            onView={setViewing}
            onEdit={editActivity}
            onDelete={setDeleting}
          />
        )}

        {filtered.length === 0 && state.activities.length > 0 && (
          <p className="muted mt-6 text-center text-sm">
            No activities match these filters. Try changing your search.
          </p>
        )}

        <p className="muted mt-8 text-center text-xs">
          Changes are saved on this device. Drag an activity card onto another
          day to move it.
        </p>
      </main>

      {/* Create Day Modal */}
      {dayModal && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setDayModal(false)
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-day-title"
            className="surface w-full max-w-md rounded-2xl border bg-white p-6 shadow-xl"
          >
            <h2
              id="new-day-title"
              className="mb-2 text-xl font-bold"
            >
              Create a new day
            </h2>

            <p className="muted mb-5 text-sm">
              Give your itinerary day a name.
            </p>

            <form onSubmit={submitNewDay}>
              <label
                htmlFor="new-day-name"
                className="mb-2 block text-sm font-medium"
              >
                Day name
              </label>

              <input
                id="new-day-name"
                autoFocus
                required
                value={dayName}
                onChange={(e) => setDayName(e.target.value)}
                placeholder="e.g. Day 3 · Shopping"
                className="w-full rounded-xl border px-3 py-3 text-sm"
              />

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDayModal(false)}
                  className="rounded-xl border px-4 py-2 text-sm"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={!dayName.trim()}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Create day
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* Add / Edit Activity Modal */}
      {modal && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/40 p-4">
          <section className="surface w-full max-w-lg rounded-2xl border bg-white p-6 shadow-xl">
            <h2 className="mb-4 text-lg font-bold">
              {editingId ? 'Edit activity' : 'Add activity'}
            </h2>

            {error && (
              <p role="alert" className="mb-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <ActivityForm
              value={form}
              onChange={setForm}
              onSubmit={saveActivity}
              onCancel={() => setModal(false)}
              days={visibleDays}
            />
          </section>
        </div>
      )}

      {/* Lazy-loaded dialogs */}
      <Suspense
        fallback={
          <div
            role="status"
            className="fixed inset-0 z-40 grid place-items-center bg-black/20 text-sm"
          >
            Loading dialog...
          </div>
        }
      >
        <ActivityDetailModal
          activity={viewing}
          onClose={() => setViewing(null)}
          onEdit={() => editActivity(viewing)}
        />

        <ConflictModal
          conflict={conflict}
          onClose={() => setConflict(null)}
          onKeep={() => setConflict(null)}
          onUseServer={() => {
            setConflict(null)
            setToast(
              'Server version selected. Review the latest synced data.',
            )
          }}
        />
      </Suspense>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete activity?"
        message={`Delete "${deleting?.title}" from your itinerary? This cannot be undone except with Undo.`}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          runAction(
            {
              type: 'DELETE_ACTIVITY',
              id: deleting.id,
            },
            deleting.id,
          )
          setDeleting(null)
        }}
      />

      <Toast
        message={toast}
        onClose={() => setToast('')}
      />
    </div>
  )
}
