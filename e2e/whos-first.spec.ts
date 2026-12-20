import { expect, test } from '@playwright/test'
import { toSecondSettingsStep } from './steps.ts'

test('who is first: play to the target and crown the winner', async ({ page }) => {
  await page.goto('/games/whos-first')
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await page.getByRole('textbox', { name: 'Ім’я гравця 1' }).fill('Оля')
  await page.getByRole('textbox', { name: 'Ім’я гравця 2' }).fill('Петро')
  await page.getByRole('button', { name: 'Далі' }).click()
  await page.getByRole('button', { name: '5', exact: true }).click()
  await toSecondSettingsStep(page)
  await page.getByRole('button', { name: 'Почати гру' }).click()

  for (let round = 1; round <= 5; round++) {
    await expect(page.getByRole('heading', { level: 1, name: `Раунд ${round}` })).toBeVisible()
    await page.getByRole('button', { name: 'Відкрити літеру' }).click()
    await page.getByRole('button', { name: 'Відкрити категорію' }).click()

    // Whoever names a word first gets the point.
    await page.getByRole('button', { name: 'Хто перший?' }).click()
    const sheet = page.getByRole('dialog', { name: 'Хто сказав першим?' })
    await sheet.getByRole('button', { name: /Петро/ }).click()
  }

  await expect(page.getByRole('heading', { level: 1, name: 'Петро' })).toBeVisible()
  await expect(page.getByText('Переможець')).toBeVisible()

  // A point given by mistake can be taken back.
  await page.getByRole('button', { name: 'Скасувати останній бал' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Раунд 5' })).toBeVisible()
})
