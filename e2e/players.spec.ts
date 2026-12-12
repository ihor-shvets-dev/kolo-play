import { expect, test } from '@playwright/test'

test('players set up for one game are ready in the next', async ({ page }) => {
  await page.goto('/games/whos-closer')
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await page.getByRole('textbox', { name: 'Ім’я гравця 1' }).fill('Оля')
  await page.getByRole('textbox', { name: 'Ім’я гравця 2' }).fill('Петро')
  await page.getByRole('button', { name: /Додати гравця/ }).click()
  await page.getByRole('textbox', { name: 'Ім’я гравця 3' }).fill('Іра')

  // Switch games, even after a reload: the same three players are waiting.
  await page.goto('/games/whos-first')
  await page.reload()
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await expect(page.getByRole('textbox', { name: 'Ім’я гравця 1' })).toHaveValue('Оля')
  await expect(page.getByRole('textbox', { name: 'Ім’я гравця 2' })).toHaveValue('Петро')
  await expect(page.getByRole('textbox', { name: 'Ім’я гравця 3' })).toHaveValue('Іра')
})
