import { expect, test } from '@playwright/test'

test('would you rather: play one category through and see the choices', async ({ page }) => {
  await page.goto('/games/would-you-rather')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Течи те')

  await page.getByRole('button', { name: 'Зняти всі' }).click()
  await page.getByRole('button', { name: /Час і світ/ }).click()
  const summary = await page.getByText(/^Запитань: \d+$/).textContent()
  const count = Number(summary?.replace(/\D/g, ''))
  expect(count).toBeGreaterThan(5)
  await page.getByRole('button', { name: 'Почати' }).click()

  const progress = page.getByRole('heading', { level: 1 })
  await expect(progress).toContainText(`1 з ${count}`)

  // Tap the top option on every question, skipping one along the way.
  const top = page.locator('button[class*="halfA"]')
  for (let question = 1; question <= count; question++) {
    await expect(progress).toContainText(`${question} з ${count}`)
    if (question === 5) await page.getByRole('button', { name: 'Пропустити' }).click()
    else await top.click()
  }

  await expect(page.getByRole('heading', { level: 1, name: 'Готово' })).toBeVisible()
  await expect(page.getByText(`Обрано: ${count - 1}. Пропущено: 1.`)).toBeVisible()
  await expect(page.getByRole('listitem')).toHaveCount(count - 1)

  await page.getByRole('button', { name: 'Категорії' }).click()
  await expect(page.getByRole('button', { name: /Час і світ/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})
