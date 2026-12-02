// The profile lives in the address (?university=3&program_type=1&skills=4,9), so results can be shared and Back works.
import type { Profile } from '@/api/client'

export type ProfileKind = 'university' | 'program_type' | 'company' | 'skill'

export interface UrlProfile {
  university?: number
  program_type?: number
  company?: number
  skills: number[]
}

export const MAX_SKILLS = 50 // the API's limit

export function toId(text: string | null | undefined): number | undefined {
  if (!text || !/^\d{1,15}$/.test(text)) return undefined // 15 digits stay exact in a JS number
  const id = Number(text)
  return id > 0 ? id : undefined
}

/** Anything malformed in a hand-edited or old link is dropped, not sent. */
export function readProfile(params: URLSearchParams): UrlProfile {
  const skills = (params.get('skills') ?? '').split(',').map(toId).filter((id): id is number => id !== undefined)
  return {
    university: toId(params.get('university')),
    program_type: toId(params.get('program_type')),
    company: toId(params.get('company')),
    skills: [...new Set(skills)].slice(0, MAX_SKILLS),
  }
}

export function writeProfile(profile: UrlProfile): URLSearchParams {
  const params = new URLSearchParams()
  for (const key of ['university', 'program_type', 'company'] as const) {
    if (profile[key]) params.set(key, String(profile[key]))
  }
  if (profile.skills.length) params.set('skills', profile.skills.join(','))
  return params
}

/** What the recommendations endpoint takes; null when nothing is chosen yet. */
export function toApiProfile(profile: UrlProfile): Profile | null {
  const body: Profile = {}
  if (profile.university) body.university = profile.university
  if (profile.program_type) body.program_type = profile.program_type
  if (profile.company) body.company = profile.company
  if (profile.skills.length) body.skills = profile.skills
  return Object.keys(body).length ? body : null
}
