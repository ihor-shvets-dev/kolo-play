import { expect, test } from '@playwright/test'

/** Layout checks for a laptop or desktop screen. Runs in the `desktop` project only. */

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
    test(`plays ${id} in a centred column without sideways scrolling`, async ({ page }) => {
      await page.goto(`/games/${id}`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

      const layout = await page.evaluate(() => {
        const main = document.querySelector('main')?.firstElementChild
        const box = main?.getBoundingClientRect()
        const root = document.documentElement
        return {
          overflow: root.scrollWidth - root.clientWidth,
          width: box?.width ?? 0,
          leftGap: box?.left ?? 0,
          rightGap: root.clientWidth - (box?.right ?? 0),
        }
      })
      expect(layout.overflow).toBe(0)
      expect(layout.width).toBeGreaterThan(600)
      expect(layout.width).toBeLessThanOrEqual(760)
      expect(Math.abs(layout.leftGap - layout.rightGap)).toBeLessThanOrEqual(2)
    })
  }

  test('goes full screen and back', async ({ page }) => {
    await page.goto('/games/crocodile')

    await page.getByRole('button', { name: 'На весь екран' }).click()
    await expect.poll(() => page.evaluate(() => document.fullscreenElement !== null)).toBe(true)

    await page.getByRole('button', { name: 'Вийти з повноекранного режиму' }).click()
    await expect.poll(() => page.evaluate(() => document.fullscreenElement !== null)).toBe(false)
  })
})
