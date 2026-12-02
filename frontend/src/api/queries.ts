import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { ProfileKind } from '@/lib/profile'
import { api, type Profile, type Ref } from './client'

export const MIN_QUERY = 2 // the search endpoint's minimum

export function useSearch(q: string, kind: ProfileKind) {
  return useQuery({
    queryKey: ['search', kind, q],
    queryFn: ({ signal }) => api.search(q, kind, signal),
    enabled: q.length >= MIN_QUERY,
    placeholderData: keepPreviousData, // keep the old list while the next one loads, so it doesn't flicker
    select: (data) => data.results[kind] ?? [],
  })
}

const DETAIL = {
  university: api.university,
  program_type: api.programType,
  company: api.company,
  skill: api.skill,
} satisfies Record<ProfileKind, (id: number) => Promise<unknown>>

/** A chosen record's name, for ids that came from the address rather than from a search. */
export function useRefName(kind: ProfileKind, id: number) {
  return useQuery({
    queryKey: refKey(kind, id),
    queryFn: async (): Promise<Ref> => {
      const { name, name_tr = '' }: { name: string; name_tr?: string } = await DETAIL[kind](id) // companies have no Turkish name
      return { id, name, name_tr }
    },
    staleTime: Infinity,
  })
}

export const refKey = (kind: ProfileKind, id: number) => ['ref', kind, id] as const

export function useRecommendations(profile: Profile | null) {
  return useQuery({
    queryKey: ['recommendations', profile],
    queryFn: ({ signal }) => api.recommendations(profile!, signal),
    enabled: profile !== null,
    placeholderData: keepPreviousData, // old results stay (dimmed) while the new ones load
  })
}
