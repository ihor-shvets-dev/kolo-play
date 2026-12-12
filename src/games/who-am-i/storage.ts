import { MAX_NAME_LENGTH, MAX_PLAYERS } from '../../players/players'
import {
  defaultSettings,
  DURATIONS,
  MAX_CUSTOM_LENGTH,
  MODES,
  TARGETS,
  TOPICS,
  type Match,
  type Mode,
  type Settings,
  type Turn,
} from './whoAmI'

const STORAGE_KEY = 'kolo-play.who-am-i'

export interface SavedWhoAmI {
  settings: Settings
  /** The game in progress, so a reload or a phone call doesn't lose it. */
  match: Match | null
  /** Words already shown, so they don't come back too soon. */
  used: string[]
}

const empty: SavedWhoAmI = { settings: defaultSettings, match: null, used: [] }

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const isMode = (value: unknown): value is Mode => MODES.some((mode) => mode === value)

const text = (value: unknown, max: number) => (typeof value === 'string' ? value.slice(0, max) : '')

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0

function readTarget(mode: Mode, value: unknown): number {
  return TARGETS[mode].find((target) => target === value) ?? defaultSettings.targets[mode]
}

function readSettings(value: unknown): Settings {
  if (!isRecord(value)) return defaultSettings
  const saved: unknown[] = Array.isArray(value.topics) ? value.topics : []
  const duration = DURATIONS.find((seconds) => seconds === value.duration)
  const targets = isRecord(value.targets) ? value.targets : {}
  return {
    mode: isMode(value.mode) ? value.mode : defaultSettings.mode,
    topics: Array.isArray(value.topics)
      ? TOPICS.filter((topic) => saved.includes(topic))
      : defaultSettings.topics,
    duration: duration ?? defaultSettings.duration,
    custom: text(value.custom, MAX_CUSTOM_LENGTH),
    targets: { fast: readTarget('fast', targets.fast), yesNo: readTarget('yesNo', targets.yesNo) },
  }
}

function readTurn(value: unknown): Turn | null {
  return isRecord(value) && isCount(value.guessed) && isCount(value.ms)
    ? { guessed: value.guessed, ms: value.ms }
    : null
}

function readMatch(value: unknown): Match | null {
  if (!isRecord(value) || !isMode(value.mode)) return null
  const players = Array.isArray(value.players) ? value.players : []
  const turns = Array.isArray(value.turns) ? value.turns.map(readTurn) : []
  const names = players.filter((name): name is string => typeof name === 'string')
  if (names.length < 2 || names.length > MAX_PLAYERS || names.length !== players.length) return null
  if (turns.some((turn) => turn === null)) return null
  return {
    mode: value.mode,
    target: readTarget(value.mode, value.target),
    players: names.map((name) => name.slice(0, MAX_NAME_LENGTH)),
    turns: turns.filter((turn): turn is Turn => turn !== null),
  }
}

/** Reads saved settings, the game in progress and used words, dropping anything that doesn't fit. */
export function loadWhoAmI(
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
): SavedWhoAmI {
  try {
    const raw: unknown = JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null')
    if (!isRecord(raw)) return empty
    const used = Array.isArray(raw.used) ? raw.used : []
    return {
      settings: readSettings(raw.settings),
      match: readMatch(raw.match),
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
