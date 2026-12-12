export async function syncMutation(payload) {
  if (!navigator.onLine) throw new Error('Offline')
  const response = await fetch('/api/mutations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (response.status === 409) return { status: 409, ok: false, server: await response.json() }
  if (!response.ok) return { ok: false, status: response.status }
  return { ok: true, data: await response.json() }
}
