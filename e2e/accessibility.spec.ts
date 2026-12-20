import { AxeBuilder } from '@axe-core/playwright'
import { toSecondSettingsStep } from './steps.ts'
import { expect, test, type Page } from '@playwright/test'

// Settle animations so colour checks see the final frame.
test.use({ reducedMotion: 'reduce' })

/** Fails on any WCAG 2.2 A/AA violation that axe can detect on the current screen. */
async function expectNoViolations(page: Page) {
  // The main buttons float over the content while it scrolls, so a tile half under them
  // looks too small to axe. At the bottom of the page nothing is covered.
  await page.evaluate(() => {
    // A phone scrolls the screen inside <main>, a desktop scrolls the page.
    document.querySelector('main')?.scrollTo(0, 1e6)
    window.scrollTo(0, document.body.scrollHeight)
  })
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    // The Crocodile and Spy cards flip in 3D: both faces stay in the DOM, so axe reads the
    // hidden face's text as visible. Each card has a short label naming what it shows.
    .disableRules(['label-content-name-mismatch'])
    .analyze()
  expect(
    violations.map(({ id, nodes }) => `${id}: ${nodes.map((n) => n.target).join(', ')}`),
  ).toEqual([])
}

test('home screen', async ({ page }) => {
  await page.goto('/')
  await expectNoViolations(page)
})

test('players and teams', async ({ page }) => {
  await page.goto('/players')
  await page.getByRole('button', { name: 'Колір гравця 1' }).click()
  await expectNoViolations(page)
  await page.getByRole('tab', { name: /Команди/ }).click()
  await page.getByRole('button', { name: 'Розбити на команди навмання' }).click()
  await page
    .getByRole('region')
    .filter({ hasText: 'Гравець 1' })
    .getByRole('button')
    .first()
    .click()
  await expectNoViolations(page)
})

test('crocodile setup, an open card and the results', async ({ page }) => {
  await page.goto('/games/crocodile')
  await expectNoViolations(page)
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await expectNoViolations(page)
  await page.getByRole('button', { name: 'Далі' }).click()
  await expectNoViolations(page)
  await page.getByRole('button', { name: 'Почати гру' }).click()
  await page.getByRole('button', { name: /Закрита картка/ }).click()
  await expectNoViolations(page)
  await page.getByRole('button', { name: 'Вгадали!' }).click()
  await expectNoViolations(page)
  await page.getByRole('button', { name: /Гравець 2/ }).click()
  await page.getByRole('button', { name: 'Завершити гру' }).click()
  await expectNoViolations(page)
})

test("who's closer setup and reveal", async ({ page }) => {
  await page.goto('/games/whos-closer')
  await expectNoViolations(page)

  await page.getByRole('button', { name: 'Нова гра' }).click()
  await page.getByRole('button', { name: 'Далі' }).click()
  await expectNoViolations(page)
  await toSecondSettingsStep(page)
  await expectNoViolations(page)

  await page.getByRole('button', { name: 'Почати гру' }).click()
  await expectNoViolations(page)
  for (let player = 0; player < 2; player++) {
    await page.getByRole('button', { name: '7', exact: true }).click()
    await page.getByRole('button', { name: /Підтвердити/ }).click()
  }
  await expect(page.getByText('Правильна відповідь')).toBeVisible()
  await expectNoViolations(page)
})

test('spy setup and a dealt card', async ({ page }) => {
  await page.goto('/games/spy')
  await expectNoViolations(page)
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await page.getByRole('button', { name: 'Далі' }).click()
  await expectNoViolations(page)
  await toSecondSettingsStep(page)
  await expectNoViolations(page)

  await page.getByRole('button', { name: 'Роздати карти' }).click()
  await page.getByRole('button', { name: /Натисни, щоб відкрити/ }).click()
  await expectNoViolations(page)
})

test('guess the word setup, a solved word and who guessed it', async ({ page }) => {
  await page.goto('/games/guess-the-word')
  await expectNoViolations(page)
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await page.getByRole('button', { name: 'Далі' }).click()
  await expectNoViolations(page)
  await page.getByRole('button', { name: /Загадати своє слово/ }).click()
  await page.getByRole('textbox', { name: 'Слово' }).fill('ой')
  await page.getByRole('button', { name: 'Грати з цим словом' }).click()
  await page.getByRole('button', { name: 'О', exact: true }).click()
  await page.getByRole('button', { name: 'Й', exact: true }).click()
  await expectNoViolations(page)
  await page.getByRole('button', { name: 'Хто вгадав?' }).click()
  await expectNoViolations(page)
})

test('setup screens of the other games', async ({ page }) => {
  await page.goto('/games/alias')
  await expectNoViolations(page)
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await page.getByRole('button', { name: 'Далі' }).click()
  await expectNoViolations(page)

  await page.goto('/games/whos-first')
  await expectNoViolations(page)
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await page.getByRole('button', { name: 'Далі' }).click()
  await expectNoViolations(page)
  await toSecondSettingsStep(page)
  await expectNoViolations(page)

  await page.goto('/games/who-am-i')
  await expectNoViolations(page)
  await page.getByRole('button', { name: /На швидкість/ }).click()
  await expectNoViolations(page)

  await page.goto('/games/would-you-rather')
  await expectNoViolations(page)
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await page.getByRole('button', { name: 'Далі' }).click()
  await expectNoViolations(page)
  await toSecondSettingsStep(page)
  await expectNoViolations(page)
})
