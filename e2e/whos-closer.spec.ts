import { expect, test, type Page } from '@playwright/test'
import { toSecondSettingsStep } from './steps.ts'

async function enterNumber(page: Page, digits: string) {
  for (const digit of digits) {
    await page.getByRole('button', { name: digit, exact: true }).click()
  }
  await page.getByRole('button', { name: /Підтвердити/ }).click()
}

test("who's closer: play a round with two players and finish the game", async ({ page }) => {
  await page.goto('/games/whos-closer')
  await expect(page.getByRole('heading', { level: 1, name: /Хто ближче/ })).toBeVisible()

  // Setup: mode, players, then settings with the categories.
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await page.getByRole('textbox', { name: 'Ім’я гравця 1' }).fill('Аня')
  await page.getByRole('textbox', { name: 'Ім’я гравця 2' }).fill('Богдан')
  await page.getByRole('button', { name: 'Далі' }).click()
  await toSecondSettingsStep(page)
  await page.getByRole('button', { name: 'Почати гру' }).click()

  // Each player answers the same question in turn.
  await expect(page.getByText('Раунд 1', { exact: true })).toBeVisible()
  const question = await page.getByRole('heading', { level: 1 }).textContent()
  expect(question).toBeTruthy()
  await enterNumber(page, '42')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(question ?? '')
  await enterNumber(page, '7')

  // The reveal shows the real answer and the points.
  await expect(page.getByText('Правильна відповідь')).toBeVisible()
  await expect(page.getByRole('list', { name: 'Рахунок' })).toBeVisible()

  await page.getByRole('button', { name: 'Продовжити' }).click()
  await expect(page.getByText('Раунд 2', { exact: true })).toBeVisible()

  // Ending early asks first, then shows the final table.
  await page.getByRole('button', { name: 'Завершити гру' }).click()
  const dialog = page.getByRole('alertdialog', { name: 'Завершити гру?' })
  await dialog.getByRole('button', { name: 'Завершити' }).click()
  await expect(page.getByRole('heading', { name: 'Підсумкова таблиця' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Ще раз із тими ж гравцями' })).toBeVisible()
})
