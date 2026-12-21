import { CATEGORIES, GROUPS, type CategoryId, type GroupId } from './categories/bank'
import { clampTarget } from '../shared/target'
import { defaultSettings, MIN_PLAYERS, type Game, type Settings } from './whosFirst'

const STORAGE_KEY = 'razom.whos-first'

export type SetupStep = 'home' | 'players' | 'settings'

/** Everything needed to pick a game up again after a reload. */
export interface Saved {
  settings: Settings
  step: SetupStep
  game: Game | null
}

export const freshSave: Saved = { settings: defaultSettings, step: 'home', game: null }

export function loadWhosFirst(
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
): Saved {
  try {
    const raw: unknown = JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null')
    if (!isRecord(raw)) return freshSave
    const game = parseGame(raw.game)
    // Only a game in progress comes back; a finished one makes way for a new game.
    if (game?.over) return { settings: parseSettings(raw.settings), step: 'home', game: null }
    return {
      settings: parseSettings(raw.settings),
      step: raw.step === 'players' || raw.step === 'settings' ? raw.step : 'home',
      game,
    }
  } catch {
    return freshSave
  }
}

export function saveWhosFirst(
  saved: Saved,
  storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage,
): void {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(saved))
  } catch {
    // Storage can be full or blocked in private browsing; the game still works without it.
  }
}

const CATEGORY_IDS: ReadonlySet<string> = new Set(CATEGORIES.map((category) => category.id))

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function isCategory(value: unknown): value is CategoryId {
  return typeof value === 'string' && CATEGORY_IDS.has(value)
}

function isWholeNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0
}

function parseGroups(value: unknown): GroupId[] | null {
  if (!isStringArray(value) || !value.every((id) => GROUPS.includes(id as GroupId))) return null
  return value as GroupId[]
}

function parseSettings(value: unknown): Settings {
  if (!isRecord(value)) return defaultSettings
  const settings = { ...defaultSettings }
  if (typeof value.target === 'number') settings.target = clampTarget(value.target)
  if (typeof value.hardLetters === 'boolean') settings.hardLetters = value.hardLetters
  settings.groups = parseGroups(value.groups) ?? settings.groups
  return settings
}

/** A saved game is restored only if every field checks out; otherwise it is dropped. */
function parseGame(value: unknown): Game | null {
  if (!isRecord(value)) return null
  const { players, history } = value
  const validPlayers =
    Array.isArray(players) &&
    players.length >= MIN_PLAYERS &&
    players.every(
      (player) =>
        isRecord(player) && typeof player.name === 'string' && isWholeNumber(player.score),
    )
  if (!validPlayers) return null
  const validHistory =
    Array.isArray(history) &&
    history.every(
      (entry) =>
        isRecord(entry) &&
        isWholeNumber(entry.player) &&
        entry.player < players.length &&
        isWholeNumber(entry.round) &&
        typeof entry.letter === 'string' &&
        isCategory(entry.category),
    )
  const valid =
    validHistory &&
    isWholeNumber(value.target) &&
    typeof value.hardLetters === 'boolean' &&
    parseGroups(value.groups) !== null &&
    isWholeNumber(value.round) &&
    (value.phase === 0 || value.phase === 1 || value.phase === 2) &&
    typeof value.letter === 'string' &&
    isCategory(value.category) &&
    isStringArray(value.letterDeck) &&
    Array.isArray(value.categoryDeck) &&
    value.categoryDeck.every(isCategory) &&
    typeof value.over === 'boolean' &&
    typeof value.endedEarly === 'boolean'

  return valid ? (value as unknown as Game) : null
}
