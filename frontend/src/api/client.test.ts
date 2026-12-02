import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { api, ApiError, resetCsrf } from './client'

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status })
const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  resetCsrf()
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})
afterEach(() => vi.unstubAllGlobals())

const urls = () => fetchMock.mock.calls.map(([url]) => String(url))

describe('recommendations', () => {
  it('gets a CSRF token once and sends it with every POST', async () => {
    fetchMock.mockImplementation(async (url) =>
      String(url).endsWith('/csrf') ? json(200, { csrf_token: 'tok' }) : json(200, { notes: [], sections: {} }),
    )
    await api.recommendations({ university: 1 })
    await api.recommendations({ university: 2 })
    expect(urls().filter((u) => u.endsWith('/csrf'))).toHaveLength(1)
    const init = fetchMock.mock.calls[1][1]!
    expect(new Headers(init.headers).get('X-CSRFToken')).toBe('tok')
    expect(init.body).toBe('{"university":1}')
  })

  it('on a 403 gets a new token and retries once', async () => {
    let token = 0
    fetchMock.mockImplementation(async (url, init) => {
      if (String(url).endsWith('/csrf')) return json(200, { csrf_token: `t${++token}` })
      return new Headers(init?.headers).get('X-CSRFToken') === 't2' ? json(200, { ok: 1 }) : json(403, { detail: 'CSRF' })
    })
    await expect(api.recommendations({ company: 3 })).resolves.toEqual({ ok: 1 })
  })

  it('does not retry a second 403', async () => {
    fetchMock.mockImplementation(async (url) =>
      String(url).endsWith('/csrf') ? json(200, { csrf_token: 'x' }) : json(403, { detail: 'CSRF check failed' }),
    )
    await expect(api.recommendations({ company: 3 })).rejects.toMatchObject({ status: 403 })
    expect(urls().filter((u) => u.endsWith('/recommendations'))).toHaveLength(2)
  })

  it('does not keep a failed token request', async () => {
    fetchMock.mockResolvedValueOnce(json(500, {}))
    await expect(api.recommendations({ company: 3 })).rejects.toBeInstanceOf(ApiError)
    fetchMock.mockImplementation(async (url) =>
      String(url).endsWith('/csrf') ? json(200, { csrf_token: 'ok' }) : json(200, {}),
    )
    await expect(api.recommendations({ company: 3 })).resolves.toEqual({})
  })
})

describe('errors', () => {
  it('carries the status and the API detail text', async () => {
    fetchMock.mockResolvedValue(json(404, { detail: 'No university with id 9.' }))
    await expect(api.university(9)).rejects.toMatchObject({ status: 404, message: 'No university with id 9.' })
  })

  it('flattens validation details and survives a body that is not JSON', async () => {
    fetchMock.mockResolvedValueOnce(json(422, { detail: [{ msg: 'Give at least 2 letters.' }] }))
    await expect(api.search('a')).rejects.toThrow('Give at least 2 letters.')
    fetchMock.mockResolvedValueOnce(new Response('<html>', { status: 502, statusText: 'Bad Gateway' }))
    await expect(api.skill(1)).rejects.toMatchObject({ status: 502, message: 'Bad Gateway' })
  })
})

it('search encodes the query and the optional type', async () => {
  fetchMock.mockImplementation(async () => json(200, { results: {} }))
  await api.search('Boğaziçi & co', 'university')
  await api.search('java')
  expect(urls()).toEqual([
    '/api/v1/search?q=Bo%C4%9Fazi%C3%A7i+%26+co&type=university',
    '/api/v1/search?q=java',
  ])
})
