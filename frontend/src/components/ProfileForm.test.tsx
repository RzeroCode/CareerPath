import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { json, stubApi } from '@/test/api'
import { renderAt } from '@/test/render'

afterEach(() => vi.unstubAllGlobals())

const SKILLS = [
  { id: 4, name: 'Python', name_tr: '' },
  { id: 9, name: 'PyTorch', name_tr: '' },
]

function searchApi() {
  return stubApi((path) => {
    const url = new URL(path, 'http://x')
    if (url.pathname === '/api/v1/search') {
      const q = url.searchParams.get('q')!.toLowerCase()
      const kind = url.searchParams.get('type')!
      const pool = kind === 'skill' ? SKILLS : [{ id: 5, name: 'Boğaziçi Üniversitesi', name_tr: 'Boğaziçi Üniversitesi' }]
      return json(200, { results: { [kind]: pool.filter((r) => r.name.toLowerCase().startsWith(q)) } })
    }
    if (path === '/api/v1/skills/4') return json(200, { id: 4, name: 'Python', name_tr: '' })
    if (path === '/api/v1/universities/5') return json(200, { id: 5, name: 'Boğaziçi Üniversitesi', name_tr: 'Boğaziçi Üniversitesi' })
  })
}

it('finds, picks with the keyboard, and puts the choice in the address', async () => {
  searchApi()
  const { router } = renderAt('/')
  const box = screen.getByRole('combobox', { name: 'Your skills' })
  await userEvent.type(box, 'py')
  const list = await screen.findByRole('listbox', { name: 'Your skills' })
  expect(within(list).getAllByRole('option').map((o) => o.textContent)).toEqual(['Python', 'PyTorch'])
  expect(screen.getByText('2 matches')).toBeTruthy() // announced to screen readers

  await userEvent.keyboard('{ArrowDown}{ArrowDown}')
  expect(box.getAttribute('aria-activedescendant')).toBe(within(list).getAllByRole('option')[1].id)
  await userEvent.keyboard('{Enter}')

  expect(router.state.location.search).toBe('?skills=9')
  expect(screen.getByRole('list', { name: 'Chosen: Your skills' }).textContent).toContain('PyTorch')
  expect((box as HTMLInputElement).value).toBe('')
})

it('does not offer what is already chosen, and Escape closes then clears', async () => {
  searchApi()
  renderAt('/?skills=4')
  expect(await screen.findByRole('button', { name: 'Remove Python' })).toBeTruthy() // name fetched for an id from the address
  const box = screen.getByRole('combobox', { name: 'Your skills' })
  await userEvent.type(box, 'py')
  const list = await screen.findByRole('listbox')
  expect(within(list).getAllByRole('option').map((o) => o.textContent)).toEqual(['PyTorch'])

  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('listbox')).toBeNull()
  expect((box as HTMLInputElement).value).toBe('py')
  await userEvent.keyboard('{Escape}')
  expect((box as HTMLInputElement).value).toBe('')
})

it('removing a choice updates the address and keeps focus in that field', async () => {
  searchApi()
  const { router } = renderAt('/?university=5&skills=4')
  await userEvent.click(await screen.findByRole('button', { name: 'Remove Python' }))
  expect(router.state.location.search).toBe('?university=5')
  expect(document.activeElement).toBe(screen.getByRole('combobox', { name: 'Your skills' }))

  await userEvent.click(screen.getByRole('button', { name: 'Clear all' }))
  expect(router.state.location.search).toBe('')
})

it('says so when a linked choice no longer exists', async () => {
  searchApi()
  renderAt('/?company=77')
  expect(await screen.findByText('No longer in the data')).toBeTruthy()
})

it('explains a rate limit instead of showing nothing', async () => {
  stubApi(() => json(429, { detail: 'Too many requests' }))
  renderAt('/')
  await userEvent.type(screen.getByRole('combobox', { name: 'Company' }), 'acme')
  expect(await screen.findAllByText('Too many searches. Wait a minute and try again.')).toHaveLength(2) // shown and announced
})

it('waits for 2 letters and for a pause in typing before searching', async () => {
  const calls = searchApi()
  renderAt('/')
  const box = screen.getByRole('combobox', { name: 'University' })
  await userEvent.type(box, 'b')
  await new Promise((resolve) => setTimeout(resolve, 300))
  expect(calls.filter((c) => c.startsWith('/api/v1/search'))).toEqual([])
  await userEvent.type(box, 'ogazici')
  await waitFor(() => expect(calls.filter((c) => c.startsWith('/api/v1/search'))).toEqual(['/api/v1/search?q=bogazici&type=university']))
})
