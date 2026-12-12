import { expect, test } from '@playwright/test'

test('guess the word: the host hides a word and the table guesses it', async ({ page }) => {
  await page.goto('/games/guess-the-word')
  await expect(page.getByText('Оберіть тему для гри')).toBeVisible()

  // The host types a secret word.
  await page.getByRole('button', { name: /Загадати своє слово/ }).click()
  await page.getByRole('textbox', { name: 'Слово' }).fill('мама')
  await page.getByRole('button', { name: 'Почати гру' }).click()

  // A wrong letter counts as a miss and is disabled.
  await page.getByRole('button', { name: 'Б', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Б', exact: true })).toBeDisabled()

  // Letters can also be typed on a keyboard, even on an English layout: F is where А sits.
  await page.getByRole('button', { name: 'М', exact: true }).click()
  await page.keyboard.press('f')

  await expect(page.getByRole('heading', { name: 'Вгадали!' })).toBeVisible()
  await expect(page.getByText('Слово «МАМА». Помилок по дорозі: 1.')).toBeVisible()

  // The next word comes from a theme.
  await page.getByRole('button', { name: 'Наступне слово' }).click()
  await expect(page.getByRole('heading', { name: 'Вгадали!' })).toBeHidden()
})
