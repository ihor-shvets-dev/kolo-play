import { expect, test } from '@playwright/test'

test('crocodile: act out words, score the guessers and crown the winner', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: /Крокодил/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Крокодил' })).toBeVisible()

  // Players come from the shared list.
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await page.getByRole('textbox', { name: 'Ім’я гравця 1' }).fill('Оля')
  await page.getByRole('textbox', { name: 'Ім’я гравця 2' }).fill('Петро')
  await page.getByRole('textbox', { name: 'Ім’я гравця 3' }).fill('Іра')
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
