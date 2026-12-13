import { CATEGORIES, DEFAULT_ROUNDS, isRounds, type Category, type Rounds } from './wouldYouRather'

const STORAGE_KEY = 'kolo-play.would-you-rather'

export interface Settings {
  categories: Category[]
  rounds: Rounds
}

const DEFAULTS: Settings = { categories: [...CATEGORIES], rounds: DEFAULT_ROUNDS }

/** Only the settings are saved; a game in progress is short enough to replay. */
export function loadSettings(
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
): Settings {
  try {
    const raw: unknown = JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null')
    if (typeof raw !== 'object' || raw === null) return { ...DEFAULTS }
    const { categories: saved, rounds } = raw as Record<string, unknown>
    const categories = Array.isArray(saved)
      ? CATEGORIES.filter((category) => saved.includes(category))
      : []
    return {
      categories: categories.length > 0 ? categories : [...CATEGORIES],
      rounds: isRounds(rounds) ? rounds : DEFAULT_ROUNDS,
    }
  } catch {
    return { ...DEFAULTS }
  }
}

export function saveSettings(
  settings: Settings,
  storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage,
): void {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Storage can be full or blocked in private browsing; the game still works without it.
  }
}
