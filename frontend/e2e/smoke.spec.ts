// Runs against Django with tests/fixtures/dataset_example.json loaded (made-up data: Medicine, Nursing,
// "Example Medical University" / "Örnek Tıp Üniversitesi"). Postings in it age out, so nothing here needs open ones.
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

test.use({ locale: 'en-GB' })

async function expectNoAxeViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
}

test('finds a university without Turkish letters, picks it by keyboard and shows its outcomes', async ({ page }) => {
  await page.goto('/')
  const box = page.getByRole('combobox', { name: 'University' })
  await box.fill('ornek tip')
  await expect(page.getByRole('option', { name: /Example Medical University/ })).toBeVisible()
  await box.press('ArrowDown')
  await box.press('Enter')

  await expect(page).toHaveURL(/\?university=\d+$/)
  await expect(page.getByRole('button', { name: 'Remove Example Medical University' })).toBeVisible()
  const outcomes = page.getByRole('region', { name: 'Graduate outcomes' })
  await expect(outcomes.getByText('91.5%')).toBeVisible() // Medicine's employment rate in the fixture
  await expect(outcomes.getByText('Sources: Example dataset', { exact: false })).toBeVisible()
  await expectNoAxeViolations(page)
})

test('a detail page leads to results, and Back returns to it', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('combobox', { name: 'Program' }).fill('nurs')
  await page.getByRole('option', { name: /Nursing/ }).click()
  await page.getByRole('region', { name: 'Universities offering it' }).getByRole('link', { name: 'Sample Health University' }).click()

  await expect(page.getByRole('heading', { level: 1, name: 'Sample Health University' })).toBeVisible()
  await expect(page).toHaveTitle('Sample Health University · CareerPath')
  await expect(page.getByRole('main')).toBeFocused() // screen readers start at the new content
  await expectNoAxeViolations(page)

  await page.getByRole('link', { name: 'See where it leads' }).click()
  await expect(page).toHaveURL(/\?university=\d+$/)
  await expect(page.getByRole('region', { name: 'Graduate outcomes' })).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('heading', { level: 1, name: 'Sample Health University' })).toBeVisible()
})

test('Turkish is remembered across visits and the Turkish screen passes axe', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'TR Türkçe' }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr')
  await page.getByRole('combobox', { name: 'Bölüm' }).fill('tip')
  await page.getByRole('option', { name: /Tıp/ }).click()
  await expect(page.getByRole('region', { name: 'Mezunların durumu' }).getByText('%91,5')).toBeVisible()
  await expectNoAxeViolations(page)
})
