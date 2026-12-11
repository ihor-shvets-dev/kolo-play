import { initialState, isLevel, LEVELS, type CrocodileState } from './crocodile'

const STORAGE_KEY = 'kolo-play.crocodile'

/** What survives a reload: level, score and decks. The open card does not, so no word leaks. */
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
  const saved: SavedState = { level: state.level, score: state.score, decks: state.decks }
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(saved))
  } catch {
    // Storage can be full or blocked in private browsing; the game still works without it.
  }
}

function parseSaved(raw: unknown): Partial<SavedState> {
  if (typeof raw !== 'object' || raw === null) return {}
  const record = raw as Record<string, unknown>
  const saved: Partial<SavedState> = {}

  if (isLevel(record.level)) saved.level = record.level
  if (typeof record.score === 'number' && Number.isInteger(record.score) && record.score >= 0) {
    saved.score = record.score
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
