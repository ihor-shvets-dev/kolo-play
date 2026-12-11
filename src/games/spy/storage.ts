import { defaultSettings, normalizeSettings, type SpySettings } from './spy'
import { LOCATION_CATEGORIES } from './locations/bank'

const STORAGE_KEY = 'kolo-play.spy'

/**
 * Only settings are saved. A deal in progress is never stored, so a reload
 * can't show anyone else's card.
 */
export function loadSpySettings(
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
): SpySettings {
  try {
    const raw: unknown = JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null')
    if (typeof raw !== 'object' || raw === null) return defaultSettings
    const record = raw as Record<string, unknown>
    const saved: unknown[] = Array.isArray(record.categories) ? record.categories : []
    const categories = LOCATION_CATEGORIES.filter((category) => saved.includes(category))
    return normalizeSettings({
      players: typeof record.players === 'number' ? record.players : defaultSettings.players,
      spies: typeof record.spies === 'number' ? record.spies : defaultSettings.spies,
      categories: categories.length > 0 ? categories : defaultSettings.categories,
    })
  } catch {
    return defaultSettings
  }
}

export function saveSpySettings(
  settings: SpySettings,
  storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage,
): void {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Storage can be full or blocked in private browsing; the game still works without it.
  }
}
