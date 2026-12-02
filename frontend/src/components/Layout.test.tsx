import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import i18n from '@/i18n'
import { en } from '@/locales/en'
import { tr } from '@/locales/tr'
import { renderAt } from '@/test/render'

it('switches language, marks the page language and remembers the choice', async () => {
  renderAt('/')
  await userEvent.click(screen.getByRole('button', { name: 'TR Türkçe' }))
  expect(screen.getByText(tr.app.tagline)).toBeTruthy()
  expect(document.documentElement.lang).toBe('tr')
  expect(localStorage.getItem('careerpath.lang')).toBe('tr')
  expect(screen.getByRole('button', { name: 'TR Türkçe' }).getAttribute('aria-pressed')).toBe('true')

  await userEvent.click(screen.getByRole('button', { name: 'EN English' }))
  expect(screen.getByText(en.app.tagline)).toBeTruthy()
  expect(document.documentElement.lang).toBe('en')
})

it('remembers only a language the user picked, not the guess', async () => {
  renderAt('/')
  await i18n.changeLanguage('tr') // what a Turkish browser gets on its first visit
  expect(localStorage.getItem('careerpath.lang')).toBeNull()
})

it('names each language button with its visible text, for voice control', () => {
  renderAt('/')
  for (const name of screen.getAllByRole('button').map((b) => b.getAttribute('aria-label') ?? '')) {
    expect(name).toMatch(/^(TR|EN) /)
  }
})

it('shows a not-found screen for unknown addresses and names it in the title', async () => {
  renderAt('/no/such/page')
  expect(await screen.findByRole('heading', { name: en.notFound.title })).toBeTruthy()
  expect(document.title).toBe(`${en.notFound.title} · CareerPath`)
})

it('moves focus to the content after navigating, not on first load', async () => {
  const { router } = renderAt('/')
  const main = screen.getByRole('main')
  expect(document.activeElement).not.toBe(main)
  const focus = vi.spyOn(main, 'focus')
  await act(() => router.navigate('/elsewhere'))
  expect(document.activeElement).toBe(main)
  expect(focus).toHaveBeenCalledWith({ preventScroll: true }) // Back must keep its restored scroll position
})

it('offers a skip link to the content', () => {
  renderAt('/')
  expect(screen.getByRole('link', { name: en.nav.skip }).getAttribute('href')).toBe('#main')
})
