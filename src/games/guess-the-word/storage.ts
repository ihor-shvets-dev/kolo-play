import { parseScoreboard, type ScoredPlayer } from '../../players/scoring'
import { readTarget } from '../shared/target'
import { MIN_PLAYERS, THEMES, type Decks, type ThemeId } from './guessTheWord'

const STORAGE_KEY = 'razom.guess-the-word'

/**
 * The chosen themes, the shuffled decks (so words don't repeat after a reload)
 * and the scores. The open word is never saved.
 */
export interface Saved {
  themes: ThemeId[]
  /** Points to win. */
  target: number
  decks: Decks
  /** Null until players are picked. */
  players: ScoredPlayer[] | null
  /** The game was ended and the results are showing. */
  over: boolean
}

export const freshSave: Saved = {
  themes: [...THEMES],
  target: 10,
  decks: {},
  players: null,
  over: false,
}

function isTheme(value: unknown): value is ThemeId {
  return THEMES.includes(value as ThemeId)
}

export function loadGuessTheWord(
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
): Saved {
  try {
    const raw: unknown = JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null')
    if (typeof raw !== 'object' || raw === null) return freshSave
    const record = raw as Record<string, unknown>
    const decks: Decks = {}
    if (typeof record.decks === 'object' && record.decks !== null) {
      for (const [key, deck] of Object.entries(record.decks)) {
        if ((key !== 'all' && !isTheme(key)) || !Array.isArray(deck)) continue
        const valid = deck.every(
          (entry: unknown) =>
            typeof entry === 'object' &&
            entry !== null &&
            typeof (entry as Record<string, unknown>).word === 'string' &&
            isTheme((entry as Record<string, unknown>).theme),
        )
        if (valid) decks[key as keyof Decks] = deck as Decks['all']
      }
    }
    const players = parseScoreboard(record.players, MIN_PLAYERS)
    return {
      themes: Array.isArray(record.themes)
        ? THEMES.filter((theme) => (record.themes as unknown[]).includes(theme))
        : [...THEMES],
      target: readTarget(record.target, freshSave.target),
      decks,
      players,
      over: players !== null && record.over === true,
    }
  } catch {
    return freshSave
  }
}

export function saveGuessTheWord(
  saved: Saved,
  storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage,
): void {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(saved))
  } catch {
    // Storage can be full or blocked in private browsing; the game still works without it.
  }
}
