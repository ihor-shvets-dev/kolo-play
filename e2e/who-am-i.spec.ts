import { expect, test } from '@playwright/test'
import { toSecondSettingsStep } from './steps.ts'

test('who am I: guess the word on the card, pause, see the round and the winner', async ({
  page,
}) => {
  await page.goto('/games/who-am-i')
  await expect(page.getByRole('heading', { level: 1, name: 'Хто я?' })).toBeVisible()

  // Set up in two steps: players, then the target and categories.
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await page.getByRole('textbox', { name: 'Ім’я гравця 1' }).fill('Оля')
  await page.getByRole('textbox', { name: 'Ім’я гравця 2' }).fill('Петро')
  await page.getByRole('button', { name: 'Далі' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Налаштування гри' })).toBeVisible()
  await toSecondSettingsStep(page)
  await page.getByRole('button', { name: 'Почати гру' }).click()

  // A random player guesses first: the closed card names them.
  const closed = page.getByRole('button', { name: /^Закрита картка/ })
  const label = (await closed.getAttribute('aria-label')) ?? ''
  const first = label.includes('Вгадує Оля') ? 'Оля' : 'Петро'

  // A tap starts 3-2-1, then the card flips and the others see the word.
  const card = page.getByRole('button', { name: /^Слово: / })
  await closed.click()
  await expect(card).toBeVisible({ timeout: 5000 })
  const word = (await card.getAttribute('aria-label'))?.replace('Слово: ', '') ?? ''
  await page.getByRole('button', { name: 'Вгадано' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText(`${first} вгадує за`)
  await expect(page.getByText(word, { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Далі' }).click()

  // The second player gives up from the pause, which ends the round.
  await closed.click()
  await expect(card).toBeVisible({ timeout: 5000 })
  await page.getByRole('button', { name: 'Пауза' }).click()
  await page.getByRole('button', { name: 'Завершити раунд' }).click()
  await page.getByRole('button', { name: 'Результати раунду' }).click()
  await expect(
    page.getByRole('list', { name: 'Результати раунду' }).getByRole('listitem'),
  ).toHaveCount(2)

  // Ending the game names the leader.
  await page.getByRole('button', { name: 'Завершити', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1, name: first })).toBeVisible()
})
