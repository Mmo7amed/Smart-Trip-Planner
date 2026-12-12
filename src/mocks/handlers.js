import { http, HttpResponse, delay } from 'msw'

let mode = 'success'
export function setMockMode(nextMode) { mode = nextMode }

export const handlers = [
  http.post('/api/mutations', async ({ request }) => {
    const body = await request.json()
    await delay(500)
    if (mode === '500') return HttpResponse.json({ message: 'Simulated server error' }, { status: 500 })
    if (mode === '409') return HttpResponse.json({
      message: 'Version conflict',
      server: { ...body, title: 'Server version example', cost: 99, duration: 60 },
    }, { status: 409 })
    return HttpResponse.json({ ok: true, received: body })
  }),
]
