import { expect, test } from '@playwright/test'
import { toSecondSettingsStep } from './steps.ts'

test('who am I: take timed turns, fix an answer, see the round and the winner', async ({
  page,
}) => {
  await page.goto('/games/who-am-i')
  await expect(page.getByRole('heading', { level: 1, name: 'Хто я?' })).toBeVisible()

  // Pick a mode, then set up in two steps: players, then the target and categories.
  await expect(page.getByRole('button', { name: /На швидкість/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await page.getByRole('textbox', { name: 'Ім’я гравця 1' }).fill('Оля')
  await page.getByRole('textbox', { name: 'Ім’я гравця 2' }).fill('Петро')
  await page.getByRole('button', { name: 'Далі' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Налаштування гри' })).toBeVisible()
  await page.getByRole('button', { name: '10', exact: true }).click()
  await toSecondSettingsStep(page)
  await page.getByRole('button', { name: 'Почати гру' }).click()

  // A random player guesses first, then the phone goes round the table.
  const heading = page.getByRole('heading', { level: 1 })
  await expect(heading).toHaveText(/^Вгадує (Оля|Петро)$/)
  const first = (await heading.textContent())?.replace('Вгадує ', '') ?? ''
  const second = first === 'Оля' ? 'Петро' : 'Оля'
  await page.getByRole('button', { name: 'Почати хід' }).click()

  // After the 3-2-1 countdown the other players explain; the guesser swipes or taps.
  const guessed = page.getByRole('button', { name: 'Вгадано', exact: true })
  await expect(guessed).toBeEnabled({ timeout: 5000 })
  await guessed.click()
  await expect(page.getByText('Вгадано: 1')).toBeAttached()
  await page.getByRole('button', { name: 'Пропуск' }).click()
  await page.getByRole('button', { name: 'Завершити хід' }).click()

  // One guessed, one skipped, and the word left on screen when the turn ended.
  await expect(heading).toHaveText(`1${first}: вгадано за хід`)
  const answers = page.getByRole('list').getByRole('button')
  await expect(answers).toHaveCount(3)
  await answers.nth(1).click()
  await expect(heading).toHaveText(/^2/)

  await page.getByRole('button', { name: 'Далі' }).click()
  await expect(heading).toHaveText(`Вгадує ${second}`)
  await expect(page.getByRole('list', { name: 'Рахунок', includeHidden: true })).toContainText(
    `${first}2`,
  )

  // The second player's turn ends the round: everyone's words and points, then the game's score.
  await page.getByRole('button', { name: 'Почати хід' }).click()
  await expect(guessed).toBeEnabled({ timeout: 5000 })
  await page.getByRole('button', { name: 'Завершити хід' }).click()
  await page.getByRole('button', { name: 'Результати раунду' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Результати раунду' })).toBeVisible()
  await expect(
    page.getByRole('list', { name: 'Результати раунду' }).getByRole('listitem'),
  ).toHaveCount(2)

  // Ending the game names the leader.
  await page.getByRole('button', { name: 'Завершити', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1, name: first })).toBeVisible()
})
