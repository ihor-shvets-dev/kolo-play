import { expect, test, type Page } from '@playwright/test'
import { toSecondSettingsStep } from './steps.ts'

/** A laptop on the table: games that need no typing can be played from the keyboard alone. */

const PLAYERS = ['Оля', 'Петро', 'Іра']

/** Fills the shared player list on a game's setup screen. */
async function addPlayers(page: Page) {
  for (const [index, name] of PLAYERS.entries()) {
    await page.getByRole('textbox', { name: `Ім’я гравця ${index + 1}` }).fill(name)
  }
}

test('crocodile: open a card and score it with the keyboard', async ({ page }) => {
  await page.goto('/games/crocodile')
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await addPlayers(page)
  await page.getByRole('button', { name: 'Далі' }).click()
  await page.getByRole('button', { name: 'Почати гру' }).click()
  await expect(page.getByRole('button', { name: /Закрита картка/ })).toBeVisible()

  await page.keyboard.press('Space')
  await expect(page.getByRole('button', { name: /^Слово: / })).toBeVisible()
  await page.keyboard.press('ArrowUp')
  await page
    .getByRole('dialog', { name: 'Хто вгадав?' })
    .getByRole('button', { name: /Петро/ })
    .click()
  await expect(page.getByRole('list', { name: 'Рахунок', includeHidden: true })).toContainText(
    'Петро1',
  )
  await expect(page.getByRole('button', { name: /Закрита картка/ })).toBeVisible()
})

test('spy: deal every card with the Space bar', async ({ page }) => {
  await page.goto('/games/spy')
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await addPlayers(page)
  await page.getByRole('button', { name: 'Далі' }).click()
  await toSecondSettingsStep(page)
  await page.getByRole('button', { name: 'Роздати карти' }).click()

  for (const name of PLAYERS) {
    await expect(
      page.getByRole('button', { name: `Карта: ${name}. Натисни, щоб відкрити` }),
    ).toBeVisible()
    await page.keyboard.press('Space')
    await expect(page.getByRole('button', { name: /^(Ти шпигун|Локація: .+)$/ })).toBeVisible()
    // The card ignores a close that comes right after it opened, so wait like a player would.
    await page.waitForTimeout(500)
    await page.keyboard.press('Space')
  }

  await expect(page.getByRole('heading', { name: 'Карти роздано' })).toBeVisible()
})
