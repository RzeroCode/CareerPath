// Typed calls to the Django API. Types come from openapi.json (`npm run api`), so a changed API fails the build.
import type { components } from './schema'

export type Schemas = components['schemas']
export type Profile = Schemas['ProfileIn']
export type Kind = 'university' | 'program_type' | 'field' | 'company' | 'skill'
export type Ref = Schemas['Ref']

export class ApiError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, { ...init, headers: { Accept: 'application/json', ...init.headers } })
  if (!response.ok) throw new ApiError(response.status, await errorText(response))
  return (await response.json()) as T
}

async function errorText(response: Response): Promise<string> {
  try {
    const { detail } = (await response.json()) as Schemas['ErrorOut']
    return typeof detail === 'string' ? detail : JSON.stringify(detail)
  } catch {
    return response.statusText
  }
}

let csrfToken: Promise<string> | undefined

function csrf(): Promise<string> {
  csrfToken ??= call<Schemas['CsrfOut']>('/api/v1/csrf').then(
    (body) => body.csrf_token,
    (error: unknown) => {
      csrfToken = undefined // a failed fetch must not stick
      throw error
    },
  )
  return csrfToken
}

async function post<T>(path: string, body: unknown, signal?: AbortSignal, retried = false): Promise<T> {
  const headers = { 'Content-Type': 'application/json', 'X-CSRFToken': await csrf() }
  try {
    return await call<T>(path, { method: 'POST', headers, body: JSON.stringify(body), signal })
  } catch (error) {
    if (retried || !(error instanceof ApiError && error.status === 403)) throw error
    csrfToken = undefined // the cookie was cleared or rotated: get a new token and try once more
    return post<T>(path, body, signal, true)
  }
}

export const api = {
  search: (q: string, type?: Kind, signal?: AbortSignal) =>
    call<Schemas['SearchOut']>(`/api/v1/search?${new URLSearchParams(type ? { q, type } : { q })}`, { signal }),
  recommendations: (profile: Profile, signal?: AbortSignal) =>
    post<Schemas['RecommendationOut']>('/api/v1/recommendations', profile, signal),
  university: (id: number) => call<Schemas['UniversityOut']>(`/api/v1/universities/${id}`),
  programType: (id: number) => call<Schemas['ProgramTypeOut']>(`/api/v1/program-types/${id}`),
  company: (id: number) => call<Schemas['CompanyOut']>(`/api/v1/companies/${id}`),
  skill: (id: number) => call<Schemas['SkillOut']>(`/api/v1/skills/${id}`),
}

/** For tests: forget the cached CSRF token. */
export function resetCsrf() {
  csrfToken = undefined
}
