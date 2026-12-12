import { expect, test } from '@playwright/test'

test('who am I: play a timed round, fix an answer and see the winner', async ({ page }) => {
  await page.goto('/games/who-am-i')
  await expect(page.getByRole('heading', { level: 1, name: 'Хто я?' })).toBeVisible()

  // Players come from the shared list; the first one guesses first.
  await page.getByRole('button', { name: /На швидкість/ }).click()
  await page.getByRole('button', { name: 'Змінити список гравців' }).click()
  await page.getByRole('textbox', { name: 'Ім’я гравця 1' }).fill('Оля')
  await page.getByRole('textbox', { name: 'Ім’я гравця 2' }).fill('Петро')
  await expect(page.getByRole('button', { name: 'Оля' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Почати раунд' }).click()

  // After the 3-2-1 countdown the other players explain; the guesser swipes or taps.
  const guessed = page.getByRole('button', { name: 'Вгадано', exact: true })
  await expect(guessed).toBeEnabled({ timeout: 5000 })
  await guessed.click()
  await expect(page.getByText('Вгадано: 1')).toBeAttached()
  await page.getByRole('button', { name: 'Пропуск' }).click()
  await page.getByRole('button', { name: 'Завершити раунд' }).click()

  // One guessed, one skipped, and the word left on screen when the round ended.
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('1Оля: вгадано за раунд')
  const answers = page.getByRole('list').getByRole('button')
  await expect(answers).toHaveCount(3)
  await answers.nth(1).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^2/)

  await page.getByRole('button', { name: 'У меню' }).click()
  const board = page.getByRole('region', { name: 'Рахунок вечора' })
  await expect(board.getByText('Балів: 2')).toBeVisible()

  // The evening ends on the winner.
  await page.getByRole('button', { name: 'Хто переміг?' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Оля' })).toBeVisible()
})
