import type { Page } from '@playwright/test'

/**
 * Game settings that don't fit a phone (settings plus categories, or Alias's long list)
 * take two steps there and one on desktop: on a phone, go on to the second step.
 */
export async function toSecondSettingsStep(page: Page) {
  if ((page.viewportSize()?.width ?? 0) < 1024) {
    await page.getByRole('button', { name: 'Далі' }).click()
  }
}
