import { expect, test } from '@playwright/test'

test('guess the word: the host hides a word, a player guesses it and wins', async ({ page }) => {
  await page.goto('/games/guess-the-word')

  // Players come from the shared list, then the game settings.
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await page.getByRole('textbox', { name: 'Ім’я гравця 1' }).fill('Оля')
  await page.getByRole('textbox', { name: 'Ім’я гравця 2' }).fill('Петро')
  await page.getByRole('button', { name: 'Далі' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Налаштування гри' })).toBeVisible()

  // The host types a secret word.
  await page.getByRole('button', { name: /Загадати своє слово/ }).click()
  await page.getByRole('textbox', { name: 'Слово' }).fill('мама')
  await page.getByRole('button', { name: 'Грати з цим словом' }).click()

  // A wrong letter counts as a miss and is disabled.
  await page.getByRole('button', { name: 'Б', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Б', exact: true })).toBeDisabled()

  const board = page.getByRole('region', { name: 'Загадане слово' })
  const boardBefore = await board.boundingBox()

  // Letters can also be typed on a keyboard, even on an English layout: F is where А sits.
  await page.getByRole('button', { name: 'М', exact: true }).click()
  await page.keyboard.press('f')

  await expect(page.getByRole('heading', { name: 'Вгадали!' })).toBeVisible()
  await expect(page.getByText('Слово «МАМА». Помилок по дорозі: 1.')).toBeVisible()
  // The result takes the keyboard's place: the word stays where it was, the same size.
  expect(await board.boundingBox()).toEqual(boardBefore)
  // The word is big enough to read from across the table.
  const letter = await board.getByText('М', { exact: true }).first().boundingBox()
  expect(letter?.width).toBeGreaterThan(30)

  // Петро named it: he gets the point and the next word comes from a category.
  await page.getByRole('button', { name: 'Хто вгадав?' }).click()
  await page
    .getByRole('dialog', { name: 'Хто вгадав?' })
    .getByRole('button', { name: /Петро/ })
    .click()
  await expect(page.getByRole('heading', { name: 'Вгадали!' })).toBeHidden()
  await expect(page.getByRole('list', { name: 'Рахунок', includeHidden: true })).toContainText(
    'Петро1',
  )

  await page.getByRole('button', { name: 'Завершити гру' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Петро' })).toBeVisible()
})
