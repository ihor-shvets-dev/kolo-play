import { expect, test } from '@playwright/test'

/** A laptop on the table: games that need no typing can be played from the keyboard alone. */

test('crocodile: open, score and swap words with the keyboard', async ({ page }) => {
  await page.goto('/games/crocodile')
  await expect(page.getByRole('button', { name: /Закрита картка/ })).toBeVisible()

  await page.keyboard.press('Space')
  await expect(page.getByRole('button', { name: /^Слово: / })).toBeVisible()
  await page.keyboard.press('ArrowUp')
  await expect(page.getByText('Вгадано: 1')).toBeVisible()
  await expect(page.getByRole('button', { name: /Закрита картка/ })).toBeVisible()
})

test('spy: deal every card with the Space bar', async ({ page }) => {
  await page.goto('/games/spy')
  await page.getByRole('button', { name: 'Роздати карти' }).click()

  for (let number = 1; number <= 6; number++) {
    await expect(
      page.getByRole('button', { name: `Карта гравця ${number}. Натисни, щоб відкрити` }),
    ).toBeVisible()
    await page.keyboard.press('Space')
    await expect(page.getByRole('button', { name: /^(Ти шпигун|Локація: .+)$/ })).toBeVisible()
    // The card ignores a close that comes right after it opened, so wait like a player would.
    await page.waitForTimeout(700)
    await page.keyboard.press('Space')
  }

  await expect(page.getByRole('heading', { name: 'Карти роздано' })).toBeVisible()
})
