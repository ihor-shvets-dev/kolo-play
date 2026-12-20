import { expect, test } from '@playwright/test'
import { toSecondSettingsStep } from './steps.ts'

test('crocodile: act out words, score the guessers and crown the winner', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: /Крокодил/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Крокодил' })).toBeVisible()

  // Players come from the shared list, then the word difficulty.
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await page.getByRole('textbox', { name: 'Ім’я гравця 1' }).fill('Оля')
  await page.getByRole('textbox', { name: 'Ім’я гравця 2' }).fill('Петро')
  await page.getByRole('textbox', { name: 'Ім’я гравця 3' }).fill('Іра')
  await page.getByRole('button', { name: 'Далі' }).click()
  await page.getByRole('button', { name: /Мікс/ }).click()
  await page.getByRole('button', { name: 'Почати гру' }).click()
  await expect(page.getByText('Показує: Оля')).toBeVisible()

  // The player who acts peeks at the card, and can swap a word they can't show.
  await page.getByRole('button', { name: /Закрита картка/ }).click()
  const card = page.getByRole('button', { name: /^Слово: / })
  const firstWord = await card.getAttribute('aria-label')
  await page.getByRole('button', { name: 'Інше слово' }).click()
  await expect(card).not.toHaveAttribute('aria-label', firstWord ?? '')

  // Петро guesses: he scores and acts next.
  await page.getByRole('button', { name: 'Вгадали!' }).click()
  await page
    .getByRole('dialog', { name: 'Хто вгадав?' })
    .getByRole('button', { name: /Петро/ })
    .click()
  await expect(page.getByText('Показує: Петро')).toBeVisible()

  // The game survives a reload, then ends on the results.
  await page.reload()
  await expect(page.getByText('Показує: Петро')).toBeVisible()
  await page.getByRole('button', { name: 'Завершити гру' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Петро' })).toBeVisible()
})

test('crocodile in teams: act out words against the clock and score them', async ({ page }) => {
  await page.goto('/games/crocodile')
  await page.getByRole('button', { name: /Команди/ }).click()
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await page.getByRole('button', { name: 'Далі' }).click()
  await page.getByRole('button', { name: /Мікс/ }).click()
  await toSecondSettingsStep(page)
  await page.getByRole('button', { name: 'Почати гру' }).click()

  await expect(page.getByText('Показує команда', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Почати раунд' }).click()

  // After the 3-2-1 countdown one player acts out the words for their team.
  const guessed = page.getByRole('button', { name: /Вгадали/ })
  await expect(guessed).toBeEnabled({ timeout: 5000 })
  await guessed.click()
  await expect(page.getByText('Вгадано: 1', { exact: true })).toBeAttached()

  await page.getByRole('button', { name: 'Пауза' }).click()
  await page.getByRole('button', { name: 'Завершити раунд' }).click()
  await page.getByRole('button', { name: 'Зарахувати' }).click()

  // The other team acts next, with one point on the board for the first.
  await expect(page.getByText('Показує команда', { exact: true })).toBeVisible()
  await expect(page.getByRole('listitem').first()).toContainText('1')
})
