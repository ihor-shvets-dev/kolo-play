import { expect, test } from '@playwright/test'

test('would you rather: play one category through and see the choices', async ({ page }) => {
  await page.goto('/games/would-you-rather')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Течи те')

  await page.getByRole('button', { name: 'Нова гра' }).click()
  await page.getByRole('button', { name: 'Зняти всі' }).click()
  await page.getByRole('button', { name: /Час і світ/ }).click()
  await page.getByRole('button', { name: 'Почати' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Час і світ')

  // Tap the top option on every question, skipping the fifth, until the category runs out.
  const top = page.locator('button[class*="halfA"]')
  const done = page.getByRole('heading', { level: 1, name: 'Готово' })
  let count = 0
  while (!(await done.isVisible())) {
    count++
    const text = await top.textContent()
    if (count === 5) await page.getByRole('button', { name: 'Пропустити' }).click()
    else await top.click()
    await expect(done.or(top.filter({ hasNotText: text ?? '' }))).toBeVisible()
  }
  expect(count).toBeGreaterThan(5)

  await expect(page.getByRole('heading', { level: 1, name: 'Готово' })).toBeVisible()
  await expect(page.getByText(`Обрано: ${count - 1}. Пропущено: 1.`)).toBeVisible()
  await expect(page.getByRole('listitem')).toHaveCount(count - 1)

  await page.getByRole('button', { name: 'Категорії' }).click()
  await expect(page.getByRole('button', { name: /Час і світ/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})
