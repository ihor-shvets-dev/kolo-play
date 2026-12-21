import {
  DIFFICULTIES,
  initialState,
  isDifficulty,
  isMode,
  MIN_PLAYERS,
  type CrocodileState,
} from './crocodile'
import { parseScoreboard } from '../../players/scoring'
import { readTarget } from '../shared/target'

const STORAGE_KEY = 'razom.crocodile'

/** What survives a reload: everything but the word on the card, so it never leaks. */
type SavedState = Omit<CrocodileState, 'current' | 'open'>

export function loadCrocodile(
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
): CrocodileState {
  try {
    const raw: unknown = JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null')
    return { ...initialState, ...parseSaved(raw) }
  } catch {
    return initialState
  }
}

export function saveCrocodile(
  state: CrocodileState,
  storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage,
): void {
  const { current: _current, open: _open, ...saved } = state
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(saved satisfies SavedState))
  } catch {
    // Storage can be full or blocked in private browsing; the game still works without it.
  }
}

function parseSaved(raw: unknown): Partial<SavedState> {
  if (typeof raw !== 'object' || raw === null) return {}
  const record = raw as Record<string, unknown>
  const saved: Partial<SavedState> = {}

  if (isMode(record.mode)) saved.mode = record.mode
  // Older saves kept the difficulty as `level`.
  const difficulty = record.difficulty ?? record.level
  if (isDifficulty(difficulty)) saved.difficulty = difficulty
  saved.target = readTarget(record.target, initialState.target)
  const players = parseScoreboard(record.players, MIN_PLAYERS)
  // Only a game in progress comes back; a finished one makes way for a new game.
  if (players && record.phase === 'play') {
    const actor = typeof record.actor === 'number' ? record.actor : 0
    saved.phase = 'play'
    saved.players = players
    saved.actor = Number.isInteger(actor) && actor >= 0 && actor < players.length ? actor : 0
  }
  if (typeof record.decks === 'object' && record.decks !== null) {
    const decks: SavedState['decks'] = {}
    for (const key of DIFFICULTIES) {
      const deck: unknown = (record.decks as Record<string, unknown>)[key]
      if (Array.isArray(deck) && deck.every((word) => typeof word === 'string')) {
        decks[key] = deck
      }
    }
    saved.decks = decks
  }
  return saved
}
