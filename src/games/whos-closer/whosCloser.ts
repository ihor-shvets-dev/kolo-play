/**
 * Who's Closer: a quiz where every answer is a number. Two modes:
 *
 * - `closest`: every player answers (or passes). Closest gets +1, a bullseye
 *   gets +2, and optionally the furthest loses 1.
 * - `moreLess`: two teams. One enters a number, the other says whether the
 *   real answer is more or less. Roles swap every round.
 *
 * Pure functions over plain state, no React, so the rules can be reused in the
 * mobile app. Randomness is injected for deterministic tests.
 */
import { shuffle, type RandomSource } from '../shared/shuffle'
import { CATEGORIES, QUESTION_BANK, type Category, type QuestionId } from './questions/bank'

export type Mode = 'closest' | 'moreLess'
export type Direction = 'more' | 'less'

/** `own` means players write their own questions; it can't be mixed with bank categories. */
export type CategoryChoice = Category | 'own'

export const MIN_PLAYERS = 2
export const MAX_PLAYERS = 12
export const MIN_TARGET = 1
export const MAX_TARGET = 50

export interface Settings {
  mode: Mode
  playerNames: string[]
  teamNames: [string, string]
  categories: CategoryChoice[]
  /** Points needed to win. */
  target: number
  /** Closest mode: a new answering order every round. */
  shuffleOrder: boolean
  /** Closest mode: the least accurate answer loses a point. */
  penalty: boolean
}

export const defaultSettings: Settings = {
  mode: 'closest',
  playerNames: ['', ''],
  teamNames: ['', ''],
  categories: [...CATEGORIES],
  target: 10,
  shuffleOrder: true,
  penalty: false,
}

export interface Player {
  name: string
  score: number
}

export type RoundQuestion =
  | { kind: 'bank'; id: QuestionId }
  /** Written by the players. The text is optional: it can just be read out loud. */
  | { kind: 'own'; text: string; answer: number }

/**
 * `author`: someone writes this round's own question.
 * `answer`: players take turns answering. `judge`: the other team picks more or less.
 * `reveal`: the real answer and points. `end`: the final standings.
 */
export type Phase = 'author' | 'answer' | 'judge' | 'reveal' | 'end'

export interface Game {
  mode: Mode
  target: number
  shuffleOrder: boolean
  penalty: boolean
  categories: CategoryChoice[]
  players: Player[]
  round: number
  phase: Phase
  /** Null only while an own question is being written. */
  question: RoundQuestion | null
  /** Player indexes in answering order. In more/less: [team with the number, judging team]. */
  order: number[]
  /** Index into `order` of whoever answers now. */
  turn: number
  /** Each player's answer this round; null means they passed. */
  answers: Record<number, number | null>
  /** Points each player got this round. */
  points: Record<number, number>
  direction: Direction | null
  /** Bank questions already asked, so they don't repeat until the pool runs out. */
  used: QuestionId[]
}

export type SetupError = 'duplicateNames' | 'noCategories'

export function usesOwnQuestions(categories: readonly CategoryChoice[]): boolean {
  return categories.includes('own')
}

/** Toggles a category. Own questions replace every bank category and vice versa. */
export function toggleCategory(
  categories: readonly CategoryChoice[],
  choice: CategoryChoice,
): CategoryChoice[] {
  if (choice === 'own') return usesOwnQuestions(categories) ? [] : ['own']
  const bankOnly = categories.filter((category) => category !== 'own')
  return bankOnly.includes(choice)
    ? bankOnly.filter((category) => category !== choice)
    : [...bankOnly, choice]
}

export function clampTarget(value: number): number {
  return Math.min(MAX_TARGET, Math.max(MIN_TARGET, Math.round(value)))
}

/** Names as they will be shown: blanks are filled in with a default like "Player 2". */
export function resolveNames(settings: Settings, defaultName: (index: number) => string): string[] {
  const names = settings.mode === 'moreLess' ? settings.teamNames : settings.playerNames
  return names.map((name, index) => name.trim() || defaultName(index))
}

export function checkNames(names: readonly string[]): SetupError | null {
  const lower = names.map((name) => name.toLocaleLowerCase())
  return new Set(lower).size === lower.length ? null : 'duplicateNames'
}

export function checkSetup(settings: Settings, names: readonly string[]): SetupError | null {
  return checkNames(names) ?? (settings.categories.length === 0 ? 'noCategories' : null)
}

export function startGame(
  settings: Settings,
  names: readonly string[],
  random: RandomSource = Math.random,
): Game {
  const game: Game = {
    mode: settings.mode,
    target: settings.target,
    shuffleOrder: settings.shuffleOrder,
    penalty: settings.penalty,
    categories: [...settings.categories],
    players: names.map((name) => ({ name, score: 0 })),
    round: 0,
    phase: 'answer',
    question: null,
    order: [],
    turn: 0,
    answers: {},
    points: {},
    direction: null,
    used: [],
  }
  return nextRound(game, random)
}

/** Draws a bank question that hasn't been asked yet, starting over once the pool runs out. */
function pickQuestion(game: Game, random: RandomSource): Game {
  const current = game.question?.kind === 'bank' ? game.question.id : null
  const inCategories = QUESTION_BANK.filter((entry) => game.categories.includes(entry.category))
  let used = game.used
  let pool = inCategories.filter((entry) => !used.includes(entry.id) && entry.id !== current)
  if (pool.length === 0) {
    used = []
    pool = inCategories.filter((entry) => entry.id !== current)
  }
  if (pool.length === 0) pool = inCategories

  const picked = pool[Math.floor(random() * pool.length)]
  if (!picked) return game
  return { ...game, question: { kind: 'bank', id: picked.id }, used: [...used, picked.id] }
}

export function nextRound(game: Game, random: RandomSource = Math.random): Game {
  const round = game.round + 1
  const indexes = game.players.map((_, index) => index)
  let order: number[]
  if (game.mode === 'moreLess') {
    const numberTeam = (round - 1) % 2
    order = [numberTeam, 1 - numberTeam]
  } else {
    order = game.shuffleOrder ? shuffle(indexes, random) : indexes
  }

  const fresh: Game = {
    ...game,
    round,
    order,
    turn: 0,
    answers: {},
    points: {},
    direction: null,
  }
  if (usesOwnQuestions(game.categories)) return { ...fresh, phase: 'author', question: null }
  return pickQuestion({ ...fresh, phase: 'answer' }, random)
}

/** Swaps the question for another one. Allowed only before anyone has answered. */
export function swapQuestion(game: Game, random: RandomSource = Math.random): Game {
  if (game.phase !== 'answer' || game.turn !== 0 || game.question?.kind !== 'bank') return game
  return pickQuestion(game, random)
}

export function setOwnQuestion(game: Game, text: string, answer: number): Game {
  if (game.phase !== 'author') return game
  return { ...game, phase: 'answer', question: { kind: 'own', text: text.trim(), answer } }
}

export function correctAnswer(question: RoundQuestion): number {
  if (question.kind === 'own') return question.answer
  const entry = QUESTION_BANK.find((candidate) => candidate.id === question.id)
  if (!entry) throw new Error(`Unknown question: ${question.id}`)
  return entry.answer
}

export function currentPlayer(game: Game): number | undefined {
  return game.order[game.turn]
}

/** Records the current player's answer (null to pass) and moves the game on. */
export function submitAnswer(game: Game, value: number | null): Game {
  const player = currentPlayer(game)
  if (game.phase !== 'answer' || player === undefined) return game
  if (game.mode === 'moreLess' && value === null) return game

  const answered: Game = {
    ...game,
    answers: { ...game.answers, [player]: value },
    turn: game.turn + 1,
  }
  if (game.mode === 'moreLess') return { ...answered, phase: 'judge' }
  if (answered.turn < answered.order.length) return answered
  return scoreClosest(answered)
}

/** Rounded so floating-point noise (0.1 + 0.2) never decides a round. */
export function distance(answer: number, correct: number): number {
  return Math.round(Math.abs(answer - correct) * 1e6) / 1e6
}

function scoreClosest(game: Game): Game {
  if (!game.question) return game
  const correct = correctAnswer(game.question)
  const answered = game.order.flatMap((player) => {
    const answer = game.answers[player]
    return answer === null || answer === undefined
      ? []
      : [{ player, gap: distance(answer, correct) }]
  })
  const gaps = answered.map((entry) => entry.gap)
  const closest = Math.min(...gaps)
  const furthest = Math.max(...gaps)

  const points: Record<number, number> = {}
  for (const { player, gap } of answered) {
    if (gap === closest) points[player] = gap === 0 ? 2 : 1
    else if (gap === furthest && game.penalty) points[player] = -1
    else points[player] = 0
  }
  return finishRound(game, points)
}

/** More/less mode: the judging team picks a direction and the round is scored. */
export function judge(game: Game, direction: Direction): Game {
  const [numberTeam, judgingTeam] = game.order
  if (game.phase !== 'judge' || !game.question) return game
  if (numberTeam === undefined || judgingTeam === undefined) return game
  const claimed = game.answers[numberTeam]
  if (claimed === null || claimed === undefined) return game

  const correct = correctAnswer(game.question)
  const judgedRight =
    (direction === 'more' && correct > claimed) || (direction === 'less' && correct < claimed)
  const points = { [numberTeam]: judgedRight ? 0 : 1, [judgingTeam]: judgedRight ? 1 : 0 }
  return finishRound({ ...game, direction }, points)
}

function finishRound(game: Game, points: Record<number, number>): Game {
  const players = game.players.map((player, index) => ({
    ...player,
    score: player.score + (points[index] ?? 0),
  }))
  return { ...game, players, points, phase: 'reveal' }
}

/** True once someone has reached the target score. */
export function isOver(game: Game): boolean {
  return game.players.some((player) => player.score >= game.target)
}

export function endGame(game: Game): Game {
  return { ...game, phase: 'end' }
}

/** Same players and settings, scores back to zero. */
export function playAgain(game: Game, random: RandomSource = Math.random): Game {
  const players = game.players.map((player) => ({ ...player, score: 0 }))
  return nextRound({ ...game, players, round: 0, question: null }, random)
}

/** Indexes of everyone tied for the top score. */
export function leaders(game: Game): number[] {
  const top = Math.max(...game.players.map((player) => player.score))
  return game.players.flatMap((player, index) => (player.score === top ? [index] : []))
}

export interface Standing {
  player: number
  place: number
}

/** Players sorted by score. Tied players share a place (1, 2, 2, 4). */
export function standings(game: Game): Standing[] {
  const sorted = game.players
    .map((_, index) => index)
    .sort((a, b) => (game.players[b]?.score ?? 0) - (game.players[a]?.score ?? 0))
  return sorted.map((player) => ({
    player,
    place:
      1 +
      sorted.filter(
        (other) => (game.players[other]?.score ?? 0) > (game.players[player]?.score ?? 0),
      ).length,
  }))
}
