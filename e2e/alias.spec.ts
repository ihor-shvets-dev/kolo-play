import { expect, test } from '@playwright/test'
import { toSecondSettingsStep } from './steps.ts'

test('alias: play a round, fix a word in review and score it', async ({ page }) => {
  await page.goto('/games/alias')
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await page.getByRole('button', { name: 'Далі' }).click()
  await toSecondSettingsStep(page)
  await page.getByRole('button', { name: 'Почати гру' }).click()

  await expect(page.getByRole('heading', { name: 'Кмітливі їжаки' })).toBeVisible()
  await page.getByRole('button', { name: 'Почати раунд' }).click()

  // After the 3-2-1 countdown the team explains: two words guessed, one skipped.
  const guessed = page.getByRole('button', { name: /Вгадали/ })
  await expect(guessed).toBeEnabled({ timeout: 5000 })
  // Each answer waits for the tally, so the next tap doesn't land mid-animation.
  await guessed.click()
  await expect(page.getByText('Вгадано: 1', { exact: true })).toBeAttached()
  await guessed.click()
  await expect(page.getByText('Вгадано: 2', { exact: true })).toBeAttached()
  await page.getByRole('button', { name: 'Пропустити' }).click()
  await expect(page.getByText('Пропущено: 1', { exact: true })).toBeAttached()

  await page.getByRole('button', { name: 'Пауза' }).click()
  await page.getByRole('button', { name: 'Завершити раунд' }).click()
  await expect(page.getByRole('heading', { name: 'Раунд завершено' })).toBeVisible()

  // The skipped word was actually guessed: fix it before scoring.
  await page.getByRole('button', { name: /, пропущено$/ }).click()
  await page.getByRole('button', { name: 'Зарахувати' }).click()

  await expect(page.getByRole('heading', { name: 'Шалені вареники' })).toBeVisible()
  await expect(page.getByRole('listitem').first()).toContainText('Кмітливі їжаки3')
})
