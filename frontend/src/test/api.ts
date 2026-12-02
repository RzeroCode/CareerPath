import { vi } from 'vitest'

export const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status })

/** Answers each API call with `answer(path)`; anything it doesn't handle is a 404. Returns the paths called. */
export function stubApi(answer: (path: string, init?: RequestInit) => Response | undefined) {
  const calls: string[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init?: RequestInit) => {
      calls.push(url)
      if (url === '/api/v1/csrf') return json(200, { csrf_token: 't' })
      return answer(url, init) ?? json(404, { detail: 'Not found' })
    }),
  )
  return calls
}
