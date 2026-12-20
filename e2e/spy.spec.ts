import { expect, test } from '@playwright/test'
import { toSecondSettingsStep } from './steps.ts'

const SPY = 'Ти шпигун'
const PLAYERS = ['Оля', 'Петро', 'Іра']

test('spy: deal cards to three players by name and reveal the spy', async ({ page }) => {
  await page.goto('/games/spy')
  await expect(page.getByRole('heading', { level: 1, name: 'Шпигун' })).toBeVisible()

  // Players come from the shared list, then the settings step.
  await page.getByRole('button', { name: 'Нова гра' }).click()
  for (const [index, name] of PLAYERS.entries()) {
    await page.getByRole('textbox', { name: `Ім’я гравця ${index + 1}` }).fill(name)
  }
  await page.getByRole('button', { name: 'Далі' }).click()
  await toSecondSettingsStep(page)
  await page.getByRole('button', { name: 'Роздати карти' }).click()

  // The phone goes round the table: each player opens their card, reads it and closes it.
  const seen: string[] = []
  for (const name of PLAYERS) {
    await page.getByRole('button', { name: `Карта: ${name}. Натисни, щоб відкрити` }).click()
    const card = page.getByRole('button', { name: /^(Ти шпигун|Локація: .+)$/ })
    seen.push((await card.getAttribute('aria-label')) ?? '')
    // The card ignores a close that comes right after it opened, so wait like a player would.
    await page.waitForTimeout(500)
    await card.click()
  }

  expect(seen.filter((label) => label === SPY)).toHaveLength(1)
  expect(new Set(seen.filter((label) => label !== SPY)).size).toBe(1)
  await expect(page.getByRole('heading', { name: 'Карти роздано' })).toBeVisible()

  // Revealing needs a second tap, so nobody spoils the round by accident.
  await page.getByRole('button', { name: 'Показати локацію і шпигунів' }).click()
  await page.getByRole('button', { name: 'Гру завершено? Натисни ще раз' }).click()
  const spy = PLAYERS[seen.indexOf(SPY)] ?? ''
  await expect(page.getByText(`Шпигун: ${spy}`)).toBeVisible()

  await page.getByRole('button', { name: 'Грати ще раз' }).click()
  await expect(
    page.getByRole('button', { name: 'Карта: Оля. Натисни, щоб відкрити' }),
  ).toBeVisible()
})
