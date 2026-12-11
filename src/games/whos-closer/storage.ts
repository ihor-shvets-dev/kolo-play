import { CATEGORIES, QUESTION_BANK, type QuestionId } from './questions/bank'
import {
  clampTarget,
  defaultSettings,
  MAX_PLAYERS,
  MIN_PLAYERS,
  type CategoryChoice,
  type Game,
  type Phase,
  type Settings,
} from './whosCloser'

const STORAGE_KEY = 'kolo-play.whos-closer'

export type SetupStep = 'home' | 'players' | 'categories' | 'options'

/** Everything needed to pick a game up again after a reload or an accidental swipe. */
export interface Saved {
  settings: Settings
  step: SetupStep
  game: Game | null
}

export const freshSave: Saved = { settings: defaultSettings, step: 'home', game: null }

export function loadWhosCloser(
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
): Saved {
  try {
    const raw: unknown = JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null')
    if (!isRecord(raw)) return freshSave
    return {
      settings: parseSettings(raw.settings),
      step: isStep(raw.step) ? raw.step : 'home',
      game: parseGame(raw.game),
    }
  } catch {
    return freshSave
  }
}

export function saveWhosCloser(
  saved: Saved,
  storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage,
): void {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(saved))
  } catch {
    // Storage can be full or blocked in private browsing; the game still works without it.
  }
}

const STEPS: readonly SetupStep[] = ['home', 'players', 'categories', 'options']
const PHASES: readonly Phase[] = ['author', 'answer', 'judge', 'reveal', 'end']
const CHOICES: readonly string[] = [...CATEGORIES, 'own']
const QUESTION_IDS: ReadonlySet<string> = new Set(QUESTION_BANK.map((entry) => entry.id))

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isStep(value: unknown): value is SetupStep {
  return STEPS.includes(value as SetupStep)
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function isNumberRecord(value: unknown, allowNull: boolean): boolean {
  return (
    isRecord(value) &&
    Object.values(value).every((item) => typeof item === 'number' || (allowNull && item === null))
  )
}

function isQuestionId(value: unknown): value is QuestionId {
  return typeof value === 'string' && QUESTION_IDS.has(value)
}

function parseCategories(value: unknown): CategoryChoice[] | null {
  if (!isStringArray(value) || !value.every((item) => CHOICES.includes(item))) return null
  return value as CategoryChoice[]
}

function parseSettings(value: unknown): Settings {
  if (!isRecord(value)) return defaultSettings
  const settings = { ...defaultSettings }
  if (value.mode === 'closest' || value.mode === 'moreLess') settings.mode = value.mode
  if (
    isStringArray(value.playerNames) &&
    value.playerNames.length >= MIN_PLAYERS &&
    value.playerNames.length <= MAX_PLAYERS
  ) {
    settings.playerNames = value.playerNames
  }
  if (isStringArray(value.teamNames) && value.teamNames.length === 2) {
    settings.teamNames = [value.teamNames[0] ?? '', value.teamNames[1] ?? '']
  }
  settings.categories = parseCategories(value.categories) ?? settings.categories
  if (typeof value.target === 'number') settings.target = clampTarget(value.target)
  if (typeof value.shuffleOrder === 'boolean') settings.shuffleOrder = value.shuffleOrder
  if (typeof value.penalty === 'boolean') settings.penalty = value.penalty
  return settings
}

/** A saved game is restored only if every field checks out; otherwise it is dropped. */
function parseGame(value: unknown): Game | null {
  if (!isRecord(value)) return null
  const { question, players, order } = value
  const categories = parseCategories(value.categories)

  const validQuestion =
    question === null ||
    (isRecord(question) &&
      ((question.kind === 'bank' && isQuestionId(question.id)) ||
        (question.kind === 'own' &&
          typeof question.text === 'string' &&
          typeof question.answer === 'number')))
  const validPlayers =
    Array.isArray(players) &&
    players.length >= MIN_PLAYERS &&
    players.every(
      (player) =>
        isRecord(player) && typeof player.name === 'string' && typeof player.score === 'number',
    )
  const valid =
    (value.mode === 'closest' || value.mode === 'moreLess') &&
    PHASES.includes(value.phase as Phase) &&
    typeof value.target === 'number' &&
    typeof value.round === 'number' &&
    typeof value.turn === 'number' &&
    typeof value.shuffleOrder === 'boolean' &&
    typeof value.penalty === 'boolean' &&
    categories !== null &&
    validQuestion &&
    validPlayers &&
    Array.isArray(order) &&
    order.every((index) => typeof index === 'number' && index >= 0 && index < players.length) &&
    isNumberRecord(value.answers, true) &&
    isNumberRecord(value.points, false) &&
    (value.direction === null || value.direction === 'more' || value.direction === 'less') &&
    Array.isArray(value.used) &&
    value.used.every(isQuestionId)

  return valid ? (value as unknown as Game) : null
}
