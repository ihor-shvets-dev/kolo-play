import { expect, test } from '@playwright/test'
import { toSecondSettingsStep } from './steps.ts'

const PLAYERS = ['Оля', 'Петро', 'Іра']

test('would you rather: everyone picks, then see who answered alike', async ({ page }) => {
  await page.goto('/games/would-you-rather')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Те чи те')

  await page.getByRole('button', { name: 'Нова гра' }).click()
  for (const [index, name] of PLAYERS.entries()) {
    if (index > 1) await page.getByRole('button', { name: /Додати гравця/ }).click()
    await page.getByRole('textbox', { name: `Ім’я гравця ${index + 1}` }).fill(name)
  }
  await page.getByRole('button', { name: 'Далі' }).click()
  await page.getByRole('button', { name: '10', exact: true }).click()
  await toSecondSettingsStep(page)
  await page.getByRole('button', { name: 'Почати' }).click()

  // Оля and Петро always take the first option, Іра the second. The third question is skipped.
  const heading = page.getByRole('heading', { level: 1 })
  const done = page.getByRole('heading', { level: 1, name: 'Хто з ким схожий' })
  for (let question = 1; question <= 10; question++) {
    if (question === 3) {
      await page.getByRole('button', { name: 'Пропустити' }).click()
      continue
    }
    for (let seat = 0; seat < PLAYERS.length; seat++) {
      const player = PLAYERS[(question - 1 + seat) % PLAYERS.length] ?? ''
      await expect(heading).toContainText(player)
      const side = player === 'Іра' ? 'halfB' : 'halfA'
      await page.locator(`button[class*="${side}"]`).click()
      if (question === 10 && seat === PLAYERS.length - 1) await expect(done).toBeVisible()
      else await expect(heading).not.toContainText(player)
    }
  }

  await expect(page.getByText('Найбільше збігаються').locator('..')).toContainText(
    'Оля і Петро100%',
  )
  await expect(page.getByRole('listitem').filter({ hasText: /^Іра/ })).toContainText(
    'Найближче: Оля, Петро · 0%',
  )

  // Changing the settings starts a new game from its first step: players, then settings.
  await page.getByRole('button', { name: 'Змінити налаштування' }).click()
  await page.getByRole('button', { name: 'Далі' }).click()
  await toSecondSettingsStep(page)
  await expect(page.getByRole('button', { name: /Час і світ/ })).toBeVisible()
})
