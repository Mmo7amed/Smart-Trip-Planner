import { useState } from 'react'
export default function InlineEditor({ value, onSave, onCancel }) {
  const [text, setText] = useState(value)
  return <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) onSave(text.trim()) }}>
    <input autoFocus value={text} onChange={(e) => setText(e.target.value)} className="min-w-0 rounded-lg border px-2 py-1 text-sm text-slate-900" aria-label="Day name" />
    <button className="rounded-lg bg-blue-600 px-2 text-xs text-white">Save</button>
    <button type="button" onClick={onCancel} className="rounded-lg border px-2 text-xs">Cancel</button>
  </form>
}
