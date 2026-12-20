import { MAX_NAME_LENGTH, MAX_PLAYERS } from '../../players/players'
import {
  defaultSettings,
  DURATIONS,
  MAX_CUSTOM_LENGTH,
  MAX_WORD_LENGTH,
  MODES,
  TARGETS,
  TOPICS,
  type Match,
  type Mode,
  type Settings,
  type Turn,
} from './whoAmI'

const STORAGE_KEY = 'razom.who-am-i'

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
    shuffleOrder:
      typeof value.shuffleOrder === 'boolean' ? value.shuffleOrder : defaultSettings.shuffleOrder,
  }
}

const MAX_TURN_WORDS = 200

function readTurn(value: unknown, players: number): Turn | null {
  if (!isRecord(value) || !isCount(value.guessed) || !isCount(value.ms)) return null
  if (!isCount(value.player) || value.player >= players || !Array.isArray(value.words)) return null
  const words: unknown[] = value.words.slice(0, MAX_TURN_WORDS)
  return {
    player: value.player,
    guessed: value.guessed,
    ms: value.ms,
    words: words.map((word) => text(word, MAX_WORD_LENGTH)),
  }
}

/** A lap's order must name every player exactly once. */
function readOrder(value: unknown, players: number): number[] | null {
  if (!Array.isArray(value) || value.length !== players) return null
  const order = value.filter((seat): seat is number => isCount(seat) && seat < players)
  return new Set(order).size === players ? order : null
}

function readMatch(value: unknown): Match | null {
  if (!isRecord(value) || !isMode(value.mode)) return null
  const players = Array.isArray(value.players) ? value.players : []
  const names = players.filter((name): name is string => typeof name === 'string')
  if (names.length < 2 || names.length > MAX_PLAYERS || names.length !== players.length) return null
  const order = readOrder(value.order, names.length)
  const turns = Array.isArray(value.turns)
    ? value.turns.map((turn) => readTurn(turn, names.length))
    : []
  if (!order || typeof value.shuffleOrder !== 'boolean') return null
  if (turns.some((turn) => turn === null)) return null
  return {
    mode: value.mode,
    target: readTarget(value.mode, value.target),
    players: names.map((name) => name.slice(0, MAX_NAME_LENGTH)),
    shuffleOrder: value.shuffleOrder,
    order,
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
