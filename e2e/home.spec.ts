import { expect, test } from '@playwright/test'

test.describe('home screen', () => {
  test('lists the first release games in Ukrainian', async ({ page }) => {
    await page.goto('/')

    await expect(page).toHaveTitle(/Razom/)
    await expect(page.getByRole('heading', { level: 1, name: 'Проводьте час razom' })).toBeVisible()
    for (const name of ['Крокодил', 'Хто ближче', 'Шпигун']) {
      await expect(page.getByRole('link', { name: new RegExp(name) })).toBeVisible()
    }
  })

  test('fits a phone screen without sideways scrolling', async ({ page }) => {
    await page.goto('/')

    // Check both the page and <main>, which clips anything that bleeds into the margins.
    const overflow = await page.evaluate(() =>
      [document.documentElement, document.querySelector('main')].map((box) =>
        box ? box.scrollWidth - box.clientWidth : 0,
      ),
    )
    expect(overflow).toEqual([0, 0])
  })

  test('opens a game and comes back', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('link', { name: /Шпигун/ }).click()
    await expect(page).toHaveURL('/games/spy')
    await expect(page.getByRole('heading', { level: 1, name: 'Шпигун' })).toBeVisible()

    await page.getByRole('link', { name: 'Razom' }).click()
    await expect(page).toHaveURL('/')
  })

  test('shows a not-found screen for an unknown address', async ({ page }) => {
    await page.goto('/no-such-page')

    await expect(
      page.getByRole('heading', { level: 1, name: 'Сторінку не знайдено' }),
    ).toBeVisible()
    await page.getByRole('link', { name: 'На головну' }).click()
    await expect(page).toHaveURL('/')
  })
})

test.describe('language', () => {
  test('switches to English and remembers it after a reload', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('button', { name: 'Налаштування застосунку' }).click()
    await page
      .getByRole('dialog', { name: 'Налаштування' })
      .getByRole('button', { name: 'English' })
      .click()

    const settings = page.getByRole('dialog', { name: 'Settings' })

    await expect(settings.getByRole('button', { name: 'English' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await page.keyboard.press('Escape')
    await expect(settings).toBeHidden()
    await expect(page.getByRole('heading', { name: 'Best on a phone' })).toBeVisible()

    await page.reload()
    await expect(page.getByRole('heading', { name: 'Best on a phone' })).toBeVisible()
  })

  test.describe('with an English browser', () => {
    test.use({ locale: 'en-US' })

    test('starts in English', async ({ page }) => {
      await page.goto('/')

      await expect(page.getByRole('heading', { name: 'Best on a phone' })).toBeVisible()
      await expect(page.getByRole('link', { name: /Crocodile/ })).toBeVisible()
    })
  })
})
