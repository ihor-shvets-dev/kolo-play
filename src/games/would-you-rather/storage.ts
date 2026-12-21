import {
  CATEGORIES,
  DEFAULT_ROUNDS,
  isOver,
  isRounds,
  type Category,
  type Game,
  type Question,
  type Rounds,
  type Side,
} from './wouldYouRather'

const STORAGE_KEY = 'razom.would-you-rather'
const GAME_KEY = 'razom.would-you-rather-game'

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

/** The game in progress, or null. A finished one makes way for a new game. */
export function loadGame(
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
): Game | null {
  try {
    const game = parseGame(JSON.parse(storage?.getItem(GAME_KEY) ?? 'null'))
    return game && !isOver(game) ? game : null
  } catch {
    return null
  }
}

export function saveGame(
  game: Game | null,
  storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage,
): void {
  try {
    storage?.setItem(GAME_KEY, JSON.stringify(game))
  } catch {
    // The game still works, it just can't be picked up later.
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const isSides = (value: unknown): value is Side[] =>
  Array.isArray(value) && value.every((side) => side === 'a' || side === 'b')

const isQuestion = (value: unknown): value is Question =>
  isRecord(value) &&
  CATEGORIES.some((category) => category === value.category) &&
  typeof value.a === 'string' &&
  typeof value.b === 'string'

/** A saved game is restored only if every field checks out; otherwise it is dropped. */
function parseGame(value: unknown): Game | null {
  if (!isRecord(value)) return null
  const { players, deck, index, answers, picks, orders } = value
  if (!Array.isArray(players) || players.length < 2) return null
  const seats = players.length
  const isOrder = (order: unknown) =>
    Array.isArray(order) &&
    order.length === seats &&
    players.every((_, seat) => order.includes(seat))
  const valid =
    players.every((name) => typeof name === 'string') &&
    Array.isArray(deck) &&
    deck.every(isQuestion) &&
    Array.isArray(answers) &&
    index === answers.length &&
    answers.every((sides) => sides === null || (isSides(sides) && sides.length === seats)) &&
    isSides(picks) &&
    picks.length < seats &&
    Array.isArray(orders) &&
    orders.length >= deck.length &&
    orders.every(isOrder)
  return valid ? (value as unknown as Game) : null
}
