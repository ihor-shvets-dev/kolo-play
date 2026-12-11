import { expect, test } from '@playwright/test'

const SPY = 'Ти шпигун'

test('spy: deal cards to three players and reveal the spy', async ({ page }) => {
  await page.goto('/games/spy')
  await expect(page.getByRole('heading', { level: 1, name: 'Шпигун' })).toBeVisible()

  const fewer = page.getByRole('button', { name: 'Менше гравців' })
  while ((await page.getByRole('status', { name: 'Гравці' }).textContent()) !== '3') {
    await fewer.click()
  }
  await page.getByRole('button', { name: 'Роздати карти' }).click()

  // The phone goes round the table: each player opens their card, reads it and closes it.
  const seen: string[] = []
  for (let player = 1; player <= 3; player++) {
    await page
      .getByRole('button', { name: `Карта гравця ${player}. Натисни, щоб відкрити` })
      .click()
    const card = page.getByRole('button', { name: /^(Ти шпигун|Локація: .+)$/ })
    seen.push((await card.getAttribute('aria-label')) ?? '')
    await card.click()
  }

  expect(seen.filter((label) => label === SPY)).toHaveLength(1)
  expect(new Set(seen.filter((label) => label !== SPY)).size).toBe(1)
  await expect(page.getByRole('heading', { name: 'Карти роздано' })).toBeVisible()

  // Revealing needs a second tap, so nobody spoils the round by accident.
  await page.getByRole('button', { name: 'Показати локацію і шпигунів' }).click()
  await page.getByRole('button', { name: 'Гру завершено? Натисни ще раз' }).click()
  const spyNumber = seen.indexOf(SPY) + 1
  await expect(page.getByText(`Шпигун: гравець ${spyNumber}`)).toBeVisible()

  await page.getByRole('button', { name: 'Нова роздача' }).click()
  await expect(
    page.getByRole('button', { name: 'Карта гравця 1. Натисни, щоб відкрити' }),
  ).toBeVisible()
})
