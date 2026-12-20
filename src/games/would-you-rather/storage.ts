import { CATEGORIES, DEFAULT_ROUNDS, isRounds, type Category, type Rounds } from './wouldYouRather'

const STORAGE_KEY = 'razom.would-you-rather'

export interface Settings {
  categories: Category[]
  rounds: Rounds
  /** A new picking order on every question, instead of passing the phone round the table. */
  shuffleOrder: boolean
}

const DEFAULTS: Settings = {
  categories: [...CATEGORIES],
  rounds: DEFAULT_ROUNDS,
  shuffleOrder: false,
}

/** Only the settings are saved; a game in progress is short enough to replay. */
export function loadSettings(
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
): Settings {
  try {
    const raw: unknown = JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null')
    if (typeof raw !== 'object' || raw === null) return { ...DEFAULTS }
    const { categories: saved, rounds, shuffleOrder } = raw as Record<string, unknown>
    const categories = Array.isArray(saved)
      ? CATEGORIES.filter((category) => saved.includes(category))
      : []
    return {
      categories: categories.length > 0 ? categories : [...CATEGORIES],
      rounds: isRounds(rounds) ? rounds : DEFAULT_ROUNDS,
      shuffleOrder: typeof shuffleOrder === 'boolean' ? shuffleOrder : DEFAULTS.shuffleOrder,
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
