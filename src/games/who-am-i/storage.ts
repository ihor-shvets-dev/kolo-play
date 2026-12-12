import {
  defaultSettings,
  DURATIONS,
  MAX_CUSTOM_LENGTH,
  MAX_NAME_LENGTH,
  TOPICS,
  type Result,
  type Settings,
} from './whoAmI'

const STORAGE_KEY = 'kolo-play.who-am-i'

export interface SavedWhoAmI {
  settings: Settings
  /** Tonight's scoreboard. */
  board: Result[]
  /** Words already shown, so they don't come back too soon. */
  used: string[]
}

const empty: SavedWhoAmI = { settings: defaultSettings, board: [], used: [] }

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const text = (value: unknown, max: number) => (typeof value === 'string' ? value.slice(0, max) : '')

function readSettings(value: unknown): Settings {
  if (!isRecord(value)) return defaultSettings
  const saved: unknown[] = Array.isArray(value.topics) ? value.topics : []
  const duration = DURATIONS.find((seconds) => seconds === value.duration)
  return {
    topics: Array.isArray(value.topics)
      ? TOPICS.filter((topic) => saved.includes(topic))
      : defaultSettings.topics,
    duration: duration ?? defaultSettings.duration,
    custom: text(value.custom, MAX_CUSTOM_LENGTH),
    name: text(value.name, MAX_NAME_LENGTH),
  }
}

function readResult(value: unknown): Result | null {
  if (!isRecord(value)) return null
  const name = text(value.name, MAX_NAME_LENGTH)
  if (
    value.mode === 'fast' &&
    typeof value.duration === 'number' &&
    typeof value.guessed === 'number'
  ) {
    return { mode: 'fast', name, duration: value.duration, guessed: value.guessed }
  }
  if (
    value.mode === 'yesNo' &&
    typeof value.word === 'string' &&
    typeof value.guessed === 'boolean' &&
    typeof value.ms === 'number'
  ) {
    return { mode: 'yesNo', name, word: value.word, guessed: value.guessed, ms: value.ms }
  }
  return null
}

/** Reads saved settings, scores and used words, dropping anything that doesn't fit. */
export function loadWhoAmI(
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
): SavedWhoAmI {
  try {
    const raw: unknown = JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null')
    if (!isRecord(raw)) return empty
    const board = Array.isArray(raw.board) ? raw.board.map(readResult) : []
    const used = Array.isArray(raw.used) ? raw.used : []
    return {
      settings: readSettings(raw.settings),
      board: board.filter((result): result is Result => result !== null),
      used: used.filter((word): word is string => typeof word === 'string'),
    }
  } catch {
    return empty
  }
}

export function saveWhoAmI(
  saved: SavedWhoAmI,
  storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage,
): void {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(saved))
  } catch {
    // Storage can be full or blocked in private browsing; the game still works without it.
  }
}
