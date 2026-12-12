import { CATEGORIES, type Category } from './wouldYouRather'

const STORAGE_KEY = 'kolo-play.would-you-rather'

/** Only the chosen categories are saved; a game in progress is short enough to replay. */
export function loadCategories(
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
): Category[] {
  try {
    const raw: unknown = JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null')
    if (typeof raw !== 'object' || raw === null) return [...CATEGORIES]
    const saved: unknown = (raw as Record<string, unknown>).categories
    if (!Array.isArray(saved)) return [...CATEGORIES]
    const categories = CATEGORIES.filter((category) => saved.includes(category))
    return categories.length > 0 ? categories : [...CATEGORIES]
  } catch {
    return [...CATEGORIES]
  }
}

export function saveCategories(
  categories: readonly Category[],
  storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage,
): void {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify({ categories }))
  } catch {
    // Storage can be full or blocked in private browsing; the game still works without it.
  }
}
