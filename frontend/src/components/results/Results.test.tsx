import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import type { Schemas } from '@/api/client'
import i18n from '@/i18n'
import { json, stubApi } from '@/test/api'
import { renderAt } from '@/test/render'

afterEach(() => vi.unstubAllGlobals())

// Made-up data in the API's shape (a health program), so the screen is tested without our datasets.
const evidence = (sample_size: number, sources = ['Example source']) => ({ sources, as_of: '2026-11-20', sample_size })
const nursing = { id: 2, name: 'Nursing', name_tr: 'Hemşirelik' }

function answer(overrides: Partial<Schemas['Sections']> = {}, notes: string[] = []): Schemas['RecommendationOut'] {
  return {
    notes,
    sections: {
      outcomes: {
        items: [{
          program_type: nursing,
          figures: [
            { metric: 'employment_rate', label: '', value: 80.81, year: 2025, level: 'program_type', source: 'TÜİK', sample_size: null, sample_size_note: 'not published' },
            { metric: 'months_to_first_job', label: '', value: 11.2, year: 2025, level: 'field', source: 'TÜİK', sample_size: 1200, sample_size_note: '' },
          ],
        }],
        evidence: evidence(2, ['TÜİK']),
      },
      companies_hiring: {
        items: [{ company: { id: 7, name: 'Sample Hospital', name_tr: '' }, open_postings: 3 }],
        companies_tracked: 18,
        evidence: evidence(3),
      },
      skills: {
        enough_data: true, scope_postings: 40, scope_companies: 4, all_postings: 900,
        needs: { postings: 20, companies: 3, per_skill: 5 }, scope_label: '',
        items: Array.from({ length: 12 }, (_, i) => ({
          skill: { id: 100 + i, name: `Skill ${i}`, name_tr: '' },
          lift: 12 - i, mentions: 5 + i, share_in_scope: 0.1, held: i === 0, onet_hot: i === 1,
        })),
        evidence: evidence(40),
      },
      universities: { items: [{ id: 3, name: 'Example University', name_tr: 'Örnek Üniversitesi' }], evidence: evidence(1) },
      ...overrides,
    },
  }
}

const recommending = (body: Schemas['RecommendationOut'] | Response) =>
  stubApi((path) => {
    if (path === '/api/v1/recommendations') return body instanceof Response ? body : json(200, body)
    if (path === '/api/v1/program-types/2') return json(200, nursing)
  })

it('asks for a choice before showing anything', () => {
  const calls = stubApi(() => undefined)
  renderAt('/')
  expect(screen.getByText(/Choose anything above/)).toBeTruthy()
  expect(calls).not.toContain('/api/v1/recommendations')
})

it('shows each section with its numbers and where they come from', async () => {
  recommending(answer())
  renderAt('/?program_type=2&skills=100')
  const outcomes = await screen.findByRole('region', { name: 'Graduate outcomes' })
  expect(within(outcomes).getByText('80.8%')).toBeTruthy()
  expect(within(outcomes).getByText('11.2 months')).toBeTruthy()
  expect(within(outcomes).getByText(/Number of graduates not published/)).toBeTruthy()
  expect(within(outcomes).getByText(/broader field/)).toBeTruthy() // a field-level figure says so
  expect(within(outcomes).getByText('Sources: TÜİK · data as of 20 November 2026 · based on 2 published figures')).toBeTruthy()

  const companies = screen.getByRole('region', { name: 'Companies hiring now' })
  expect(within(companies).getByRole('link', { name: 'Sample Hospital' }).getAttribute('href')).toBe('/companies/7')
  expect(within(companies).getByText('3 open postings')).toBeTruthy()
  expect(within(companies).getByText(/job boards of 18 companies/)).toBeTruthy()

  const skills = screen.getByRole('region', { name: 'Skills employers ask for' })
  expect(within(skills).getByText('You have this')).toBeTruthy()
  expect(within(skills).getByText('12.0× as often as in all postings · named in 5 postings')).toBeTruthy()
  expect(screen.getByRole('region', { name: 'Universities offering it' })).toBeTruthy()
})

it('shows the top skills first and the rest on request', async () => {
  recommending(answer())
  renderAt('/?program_type=2')
  const skills = await screen.findByRole('region', { name: 'Skills employers ask for' })
  expect(within(skills).getAllByRole('listitem')).toHaveLength(10)
  const more = within(skills).getByRole('button', { name: 'Show all 12' })
  expect(more.getAttribute('aria-expanded')).toBe('false')
  await userEvent.click(more)
  expect(within(skills).getAllByRole('listitem')).toHaveLength(12)
  expect(within(skills).getByRole('button', { name: 'Show fewer' }).getAttribute('aria-expanded')).toBe('true')
})

it('says how much data is missing instead of ranking skills on too little', async () => {
  const base = answer().sections.skills!
  recommending(answer({ skills: { ...base, enough_data: false, scope_postings: 4, scope_companies: 1, items: [] } }))
  renderAt('/?program_type=2')
  expect(await screen.findByText(/Matching postings: 4, from companies: 1. A ranking needs at least 20 postings from at least 3 companies/)).toBeTruthy()
})

it('shows the engine note in the screen language, and Turkish names and numbers', async () => {
  await i18n.changeLanguage('tr')
  recommending(answer({}, ['No program matches all of: Example University, Nursing.']))
  renderAt('/?university=3&program_type=2')
  expect(await screen.findByText('Şunların hepsine uyan bir program yok: Example University, Nursing. Birini kaldırmayı deneyin.')).toBeTruthy()
  expect(screen.getByText('%80,8')).toBeTruthy()
  expect(screen.getByText('11,2 ay')).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Örnek Üniversitesi' })).toBeTruthy()
})

it('tells the user when a choice in the link no longer exists', async () => {
  recommending(json(422, { detail: [{ msg: 'No company with id 9.' }] }))
  renderAt('/?company=9')
  expect((await screen.findByRole('alert')).textContent).toContain('One of your choices is no longer in the data')
})

it('offers a retry when the server fails', async () => {
  recommending(json(500, {}))
  renderAt('/?company=9')
  const alert = await screen.findByRole('alert')
  expect(within(alert).getByRole('button', { name: 'Try again' })).toBeTruthy()
})

it('keeps two decimals where one would hide a difference', async () => {
  const base = answer().sections.skills!
  recommending(answer({ skills: { ...base, items: [{ ...base.items[0], lift: 1.04 }] } }))
  renderAt('/?program_type=2')
  expect(await screen.findByText(/^1\.04× as often as in all postings/)).toBeTruthy()
})
