import {
  initialState,
  isLevel,
  LEVELS,
  MIN_PLAYERS,
  type CrocodileState,
  type Player,
} from './crocodile'

const STORAGE_KEY = 'kolo-play.crocodile'

/** What survives a reload: everything but the open card, so no word leaks. */
type SavedState = Omit<CrocodileState, 'current'>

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
  const { current: _current, ...saved } = state
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(saved satisfies SavedState))
  } catch {
    // Storage can be full or blocked in private browsing; the game still works without it.
  }
}

function parsePlayers(value: unknown): Player[] | null {
  if (!Array.isArray(value) || value.length < MIN_PLAYERS) return null
  const players = value.flatMap((player: unknown) => {
    if (typeof player !== 'object' || player === null) return []
    const { name, score } = player as Record<string, unknown>
    return typeof name === 'string' && typeof score === 'number' && Number.isInteger(score)
      ? [{ name, score }]
      : []
  })
  return players.length === value.length ? players : null
}

function parseSaved(raw: unknown): Partial<SavedState> {
  if (typeof raw !== 'object' || raw === null) return {}
  const record = raw as Record<string, unknown>
  const saved: Partial<SavedState> = {}

  if (isLevel(record.level)) saved.level = record.level
  const players = parsePlayers(record.players)
  if (players && (record.phase === 'play' || record.phase === 'over')) {
    const actor = typeof record.actor === 'number' ? record.actor : 0
    saved.phase = record.phase
    saved.players = players
    saved.actor = Number.isInteger(actor) && actor >= 0 && actor < players.length ? actor : 0
  }
  if (typeof record.decks === 'object' && record.decks !== null) {
    const decks: SavedState['decks'] = {}
    for (const level of LEVELS) {
      const deck: unknown = (record.decks as Record<string, unknown>)[level]
      if (Array.isArray(deck) && deck.every((word) => typeof word === 'string')) {
        decks[level] = deck
      }
    }
    saved.decks = decks
  }
  return saved
}
