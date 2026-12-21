import { expect, test, type Locator, type Page } from '@playwright/test'

/** Layout checks for a laptop or desktop screen. Runs in the `desktop` project only. */

async function box(locator: Locator) {
  const result = await locator.boundingBox()
  if (!result) throw new Error('Element is not visible')
  return result
}

/** Fills the player name fields a setup screen starts with (two or three). */
async function fillPlayers(page: Page) {
  const fields = page.getByRole('textbox', { name: /^Ім’я гравця/ })
  await expect(fields.first()).toBeVisible()
  const names = ['Оля', 'Петро', 'Іра']
  for (const [index, field] of (await fields.all()).entries()) await field.fill(names[index] ?? '')
}

/** Opens a game, goes from its intro to the player list and on with `next`. */
async function startWithPlayers(page: Page, id: string, next: string) {
  await page.goto(`/games/${id}`)
  await page.getByRole('button', { name: 'Нова гра' }).click()
  await fillPlayers(page)
  await page.getByRole('button', { name: next }).click()
}

const GAME_IDS = [
  'crocodile',
  'whos-closer',
  'spy',
  'alias',
  'whos-first',
  'guess-the-word',
  'who-am-i',
  'would-you-rather',
]

test.describe('desktop', () => {
  test('lays the games out in a grid of rows', async ({ page }) => {
    await page.goto('/')

    const cards = page.getByRole('list').getByRole('link')
    await expect(cards).toHaveCount(GAME_IDS.length)
    const tops = await cards.evaluateAll((links) =>
      links.map((link) => Math.round(link.getBoundingClientRect().top)),
    )
    // Two rows of four on a 1440px wide screen.
    expect(new Set(tops).size).toBe(2)
  })

  for (const id of GAME_IDS) {
    test(`opens ${id} centred, without sideways scrolling`, async ({ page }) => {
      await page.goto(`/games/${id}`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

      const layout = await page.evaluate(() => {
        const root = document.documentElement
        const main = document.querySelector('main')?.getBoundingClientRect()
        return {
          overflow: root.scrollWidth - root.clientWidth,
          left: main?.left ?? 0,
          right: root.clientWidth - (main?.right ?? 0),
        }
      })
      expect(layout.overflow).toBe(0)
      // A balanced page: the same margin on both sides, never a column stuck to the left.
      expect(Math.abs(layout.left - layout.right)).toBeLessThan(2)
    })
  }

  test('a setup step is one centred column that fits the screen', async ({ page }) => {
    await page.goto('/games/whos-closer')
    await page.getByRole('button', { name: 'Нова гра' }).click()
    await fillPlayers(page)

    const field = await box(page.getByRole('textbox', { name: 'Ім’я гравця 1' }))
    const next = await box(page.getByRole('button', { name: 'Далі' }))
    const width = page.viewportSize()?.width ?? 0
    // Narrower than the screen, centred, with the button in the same column.
    expect(field.width).toBeLessThan(width * 0.6)
    expect(Math.abs(next.x + next.width / 2 - width / 2)).toBeLessThan(4)
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(
      true,
    )
  })

  // Browser windows on a MacBook Air, a scaled Full HD laptop and a Full HD monitor.
  for (const [width, height] of [
    [1440, 790],
    [1536, 730],
    [1920, 945],
  ] as const) {
    test(`fits a ${width}×${height} window without scrolling`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      for (const path of ['/', '/players', ...GAME_IDS.map((id) => `/games/${id}`)]) {
        await page.goto(path)
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        const overflow = await page.evaluate(
          () => document.documentElement.scrollHeight - innerHeight,
        )
        expect(overflow, path).toBeLessThanOrEqual(0)
      }
    })
  }

  test('crocodile: the card is in the middle, the scores beside it', async ({ page }) => {
    await startWithPlayers(page, 'crocodile', 'Далі')
    await page.getByRole('button', { name: 'Почати гру' }).click()
    await page.getByRole('button', { name: /Закрита картка/ }).click()

    const card = await box(page.getByRole('button', { name: /^Слово: / }))
    const guessed = await box(page.getByRole('button', { name: 'Вгадали!' }))
    const scores = await box(page.getByRole('list', { name: 'Рахунок' }))
    expect(scores.x).toBeGreaterThan(card.x + card.width)
    expect(guessed.y).toBeGreaterThan(card.y + card.height)
    expect(card.height).toBeGreaterThan(350)
  })

  test("who's first: letter and category cards sit side by side", async ({ page }) => {
    await page.goto('/games/whos-first')
    await page.getByRole('button', { name: 'Нова гра' }).click()
    await fillPlayers(page)
    await page.getByRole('button', { name: 'Далі' }).click()
    await page.getByRole('button', { name: 'Почати гру' }).click()
    await page.getByRole('button', { name: 'Відкрити літеру' }).click()
    await page.getByRole('button', { name: 'Відкрити категорію' }).click()

    const letter = await box(page.getByText('Літера', { exact: true }).first())
    const category = await box(page.getByText('Категорія', { exact: true }).first())
    expect(Math.abs(letter.y - category.y)).toBeLessThan(4)
    expect(category.x).toBeGreaterThan(letter.x + 300)
  })

  test('guess the word: the keyboard sits under the word, the scores beside it', async ({
    page,
  }) => {
    await startWithPlayers(page, 'guess-the-word', 'Далі')
    await page.getByRole('button', { name: 'Почати гру' }).click()

    const board = await box(page.getByRole('region', { name: 'Загадане слово' }))
    const key = await box(page.getByRole('button', { name: 'А', exact: true }))
    const scores = await box(page.getByRole('list', { name: 'Рахунок' }))
    expect(key.y).toBeGreaterThan(board.y + board.height)
    expect(scores.x).toBeGreaterThan(board.x + board.width)
  })

  test('would you rather: the options face each other, and ← → pick them', async ({ page }) => {
    await page.goto('/games/would-you-rather')
    await page.getByRole('button', { name: 'Нова гра' }).click()
    await page.getByRole('button', { name: 'Далі' }).click()
    await page.getByRole('button', { name: 'Почати' }).click()

    // Measure once the new card has risen from the stack.
    await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)))
    const [first, second] = await page.locator('button[class*="half"]').all()
    if (!first || !second) throw new Error('Expected two options')
    const a = await box(first)
    const b = await box(second)
    expect(Math.abs(a.y - b.y)).toBeLessThan(4)
    expect(b.x).toBeGreaterThan(a.x + a.width - 1)

    await expect(page.getByRole('heading', { level: 1 })).toContainText('Гравець 1')
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Гравець 2')
  })

  test('goes full screen and back', async ({ page }) => {
    await page.goto('/games/crocodile')

    await page.getByRole('button', { name: 'На весь екран' }).click()
    await expect.poll(() => page.evaluate(() => document.fullscreenElement !== null)).toBe(true)

    await page.getByRole('button', { name: 'Вийти з повноекранного режиму' }).click()
    await expect.poll(() => page.evaluate(() => document.fullscreenElement !== null)).toBe(false)
  })
})
