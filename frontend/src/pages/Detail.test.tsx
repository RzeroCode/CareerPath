import { screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { json, stubApi } from '@/test/api'
import { renderAt } from '@/test/render'

afterEach(() => vi.unstubAllGlobals())

const source = { name: 'Example source', url: 'https://example.org/data', licence: 'made up for tests', fetched_at: '2026-11-20T09:00:00+03:00' }

it('shows a university: facts, its programs as paths, and its source', async () => {
  stubApi((path) =>
    path === '/api/v1/universities/3'
      ? json(200, {
          id: 3, name: 'Example University', name_tr: 'Örnek Üniversitesi', city: 'İzmir', kind: 'state', source,
          programs: [
            { program_type: { id: 2, name: 'Nursing', name_tr: 'Hemşirelik' }, name_tr: 'Hemşirelik (İngilizce)' },
            { program_type: { id: 2, name: 'Nursing', name_tr: 'Hemşirelik' }, name_tr: 'Hemşirelik' },
          ],
        })
      : undefined,
  )
  renderAt('/universities/3')
  expect(await screen.findByRole('heading', { level: 1, name: 'Example University' })).toBeTruthy()
  expect(document.title).toBe('Example University · CareerPath')
  expect(screen.getByText('Örnek Üniversitesi').getAttribute('lang')).toBe('tr')
  expect(screen.getByText('State university')).toBeTruthy()
  expect(screen.getByRole('link', { name: 'See where it leads' }).getAttribute('href')).toBe('/?university=3')

  const programs = screen.getByRole('region', { name: 'Programs' })
  expect(within(programs).getByRole('link', { name: 'Hemşirelik (İngilizce)' }).getAttribute('href')).toBe('/?university=3&program_type=2')
  expect(within(programs).getAllByRole('link', { name: 'Nursing' })[0].getAttribute('href')).toBe('/program-types/2')

  const src = screen.getByRole('region', { name: 'Source' })
  expect(within(src).getByRole('link', { name: 'Example source' }).getAttribute('href')).toBe('https://example.org/data')
  expect(within(src).getByText('20 November 2026')).toBeTruthy()
})

it('lists the universities offering a program, and links its field as text', async () => {
  const universities = Array.from({ length: 25 }, (_, i) => ({ id: i + 1, name: `University ${i + 1}`, name_tr: '' }))
  stubApi((path) =>
    path === '/api/v1/program-types/2'
      ? json(200, { id: 2, name: 'Nursing', name_tr: 'Hemşirelik', field: { id: 9, name: 'Health and Welfare', name_tr: '' }, universities, source })
      : undefined,
  )
  renderAt('/program-types/2')
  const list = await screen.findByRole('region', { name: 'Universities offering it' })
  expect(within(list).getAllByRole('link')).toHaveLength(20)
  expect(within(list).getByRole('button', { name: 'Show all 25' })).toBeTruthy()
  expect(screen.getByText('Health and Welfare')).toBeTruthy()
  expect(screen.getByRole('link', { name: 'See where it leads' }).getAttribute('href')).toBe('/?program_type=2')
})

it('does not turn a stored non-web address into a link', async () => {
  stubApi((path) =>
    path === '/api/v1/skills/4'
      ? json(200, { id: 4, name: 'Python', name_tr: '', onet_hot: true, esco_uri: 'javascript:alert(1)', source: { ...source, url: 'javascript:alert(1)' } })
      : undefined,
  )
  renderAt('/skills/4')
  await screen.findByRole('heading', { level: 1, name: 'Python' })
  expect(screen.queryByText('ESCO entry')).toBeNull()
  expect(screen.queryByRole('link', { name: 'Example source' })).toBeNull()
  expect(screen.getByText('Example source')).toBeTruthy()
  expect(screen.getByRole('link', { name: 'See where it leads' }).getAttribute('href')).toBe('/?skills=4')
})

it('shows a company and when its job board was last read', async () => {
  stubApi((path) =>
    path === '/api/v1/companies/7' ? json(200, { id: 7, name: 'Sample Hospital', sector: '', last_fetched: null, source }) : undefined,
  )
  renderAt('/companies/7')
  await screen.findByRole('heading', { level: 1, name: 'Sample Hospital' })
  expect(screen.getByText('Not read yet')).toBeTruthy()
  expect(screen.getByText('Not known')).toBeTruthy() // empty sector
})

it('says the record is gone on a 404, and never asks the API about a malformed id', async () => {
  const calls = stubApi(() => undefined)
  renderAt('/companies/99')
  expect(await screen.findByText(/There is nothing at this address/)).toBeTruthy()

  calls.length = 0
  renderAt('/companies/abc')
  expect(screen.getAllByText(/There is nothing at this address/).length).toBeGreaterThan(0)
  expect(calls).toEqual([])
})
