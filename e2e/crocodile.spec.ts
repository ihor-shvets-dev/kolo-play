import { expect, test } from '@playwright/test'

test('crocodile: show a word, score it, and start over', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: /Крокодил/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Крокодил' })).toBeVisible()
  await expect(page.getByText('Вгадано: 0')).toBeVisible()

  // The player who shows the word peeks at the card.
  await page.getByRole('button', { name: /Закрита картка/ }).click()
  const card = page.getByRole('button', { name: /^Слово: / })
  await expect(card).toBeVisible()

  // Swapping gives a new word without scoring.
  const firstWord = await card.getAttribute('aria-label')
  await page.getByRole('button', { name: 'Інше слово' }).click()
  await expect(card).not.toHaveAttribute('aria-label', firstWord ?? '')
  await expect(page.getByText('Вгадано: 0')).toBeVisible()

  // The table guesses it: the score goes up and the card closes for the next player.
  await page.getByRole('button', { name: 'Вгадали!' }).click()
  await expect(page.getByText('Вгадано: 1')).toBeVisible()
  await expect(page.getByRole('button', { name: /Закрита картка/ })).toBeVisible()

  // The score survives a reload, then a fresh start clears it.
  await page.reload()
  await expect(page.getByText('Вгадано: 1')).toBeVisible()
  await page.getByRole('button', { name: 'Почати заново' }).click()
  await expect(page.getByText('Вгадано: 0')).toBeVisible()
})
