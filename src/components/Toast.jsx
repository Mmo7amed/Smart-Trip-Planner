export default function Toast({ message, onClose }) {
  if (!message) return null
  return <div role="status" aria-live="polite" className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-xl">
    {message}<button onClick={onClose} aria-label="Dismiss notification" className="rounded px-2 py-1 hover:bg-slate-700">×</button>
  </div>
}
