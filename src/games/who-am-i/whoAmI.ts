import type { ScoredPlayer } from '../../players/scoring'
import { shuffle, type RandomSource } from '../shared/shuffle'

/**
 * «Хто я?»: everyone but the guesser sees a word on the phone. Players take
 * turns guessing, round the table, and race to a target score.
 * - Against the clock: the others explain, the guesser names as many words as
 *   possible before time runs out. Every word guessed is a point.
 * - Yes or no: one word per turn, the guesser asks yes/no questions and a
 *   stopwatch measures how long it takes. Whoever guesses fastest in a lap
 *   (everyone has had one turn) gets the point.
 * Pure rules only; timers and swiping live in the React screens.
 */

export const CATEGORIES = [
  'animals',
  'food',
  'things',
  'jobs',
  'heroes',
  'famous',
  'sports',
  'countries',
] as const
export type Category = (typeof CATEGORIES)[number]
/** A category from the app, or the players' own words. */
export type Topic = Category | 'custom'
export const TOPICS: readonly Topic[] = [...CATEGORIES, 'custom']

export type Mode = 'fast' | 'yesNo'
export const MODES: readonly Mode[] = ['yesNo', 'fast']
export const DURATIONS = [30, 60, 90, 120] as const
/** Quick picks for points to win: words in the timed mode, fastest laps in yes or no. */
export const TARGET_PRESETS: Readonly<Record<Mode, readonly number[]>> = {
  fast: [10, 15, 20, 30],
  yesNo: [3, 5, 7, 10],
}

export const MAX_CUSTOM_LENGTH = 2000
export const MAX_WORD_LENGTH = 40
const MAX_USED = 1000

export type WordLists = Readonly<Record<Category, readonly string[]>>

export interface Settings {
  mode: Mode
  topics: Topic[]
  /** Round length in seconds, for the "against the clock" mode. */
  duration: number
  /** The players' own words, separated by commas or new lines. */
  custom: string
  /** Points needed to win, per mode. */
  targets: Record<Mode, number>
  /** A new guessing order every lap. */
  shuffleOrder: boolean
}

export const defaultSettings: Settings = {
  mode: 'yesNo',
  topics: ['animals', 'food', 'things', 'heroes'],
  duration: 60,
  custom: '',
  targets: { fast: 15, yesNo: 3 },
  shuffleOrder: true,
}

export interface Answer {
  word: string
  guessed: boolean
}

export type SetupError = 'noTopics' | 'noWords'

export function toggleTopic(settings: Settings, topic: Topic): Settings {
  const topics = settings.topics.includes(topic)
    ? settings.topics.filter((item) => item !== topic)
    : TOPICS.filter((item) => item === topic || settings.topics.includes(item))
  return { ...settings, topics }
}

/** Splits the players' own words on commas, semicolons and new lines. */
export function parseCustom(text: string): string[] {
  const words = text
    .split(/[\n,;]+/)
    .map((word) => word.trim().replace(/\s+/g, ' ').slice(0, MAX_WORD_LENGTH))
    .filter(Boolean)
  return [...new Set(words)]
}

/** Every word the chosen topics offer, without duplicates. */
export function wordPool(settings: Settings, lists: WordLists): string[] {
  const words = settings.topics.flatMap((topic) =>
    topic === 'custom' ? parseCustom(settings.custom) : lists[topic],
  )
  return [...new Set(words)]
}

export function checkSetup(settings: Settings, lists: WordLists): SetupError | null {
  if (settings.topics.length === 0) return 'noTopics'
  if (wordPool(settings, lists).length === 0) return 'noWords'
  return null
}

/**
 * Orders the pool for one round: words nobody has had yet come first, so the
 * same word only returns once the whole pool has been played.
 */
export function dealDeck(
  pool: readonly string[],
  used: readonly string[],
  random: RandomSource = Math.random,
): string[] {
  const seen = new Set(used)
  const fresh = pool.filter((word) => !seen.has(word))
  const played = pool.filter((word) => seen.has(word))
  return [...shuffle(fresh, random), ...shuffle(played, random)]
}

/** Remembers which words have been shown, across rounds and visits. */
export function markUsed(used: readonly string[], words: readonly string[]): string[] {
  const shown = new Set(words)
  return [...used.filter((word) => !shown.has(word)), ...shown].slice(-MAX_USED)
}

/** The word at `index`, starting the deck over if a very long round runs out of words. */
export function wordAt(deck: readonly string[], index: number): string {
  return deck[index % deck.length] ?? ''
}

export function countGuessed(answers: readonly Answer[]): number {
  return answers.filter((answer) => answer.guessed).length
}

/** On the result screen a tap fixes a word the guesser got (or missed) by mistake. */
export function toggleAnswer(answers: readonly Answer[], index: number): Answer[] {
  return answers.map((answer, at) =>
    at === index ? { ...answer, guessed: !answer.guessed } : answer,
  )
}

/** How one turn went, as the guesser finished it. */
export interface TurnResult {
  /** Words guessed: any number against the clock, 0 or 1 in yes or no. */
  guessed: number
  ms: number
  /** Yes or no: the one word, guessed or not. Against the clock: the words guessed. */
  words: string[]
}

/** A turn in the game: its result and who guessed. */
export interface Turn extends TurnResult {
  /** The guesser's index in `Match.players`. */
  player: number
}

export interface Match {
  mode: Mode
  target: number
  /** Players in seat order; scores and colours follow it. */
  players: string[]
  /** A new guessing order for every lap, or the same one all game. */
  shuffleOrder: boolean
  /** The guessing order of the current lap, as indexes into `players`. */
  order: number[]
  turns: Turn[]
}

/**
 * The first lap's order: shuffled, or round the table from a random player.
 * Later laps reshuffle only when `shuffleOrder` is on.
 */
function firstOrder(count: number, shuffleOrder: boolean, random: RandomSource): number[] {
  const seats = Array.from({ length: count }, (_, index) => index)
  if (shuffleOrder) return shuffle(seats, random)
  const first = Math.floor(random() * count)
  return [...seats.slice(first), ...seats.slice(0, first)]
}

/** A new game, from nobody's points. */
export function startMatch(
  names: readonly string[],
  mode: Mode,
  target: number,
  shuffleOrder: boolean,
  random: RandomSource = Math.random,
): Match {
  return {
    mode,
    target,
    players: [...names],
    shuffleOrder,
    order: firstOrder(names.length, shuffleOrder, random),
    turns: [],
  }
}

/** The same players and settings, starting over from zero. */
export function rematch(match: Match, random: RandomSource = Math.random): Match {
  return startMatch(match.players, match.mode, match.target, match.shuffleOrder, random)
}

/** The index in `players` of whoever guesses next. */
export function guesserIndex(match: Match): number {
  return match.order[match.turns.length % Math.max(1, match.order.length)] ?? 0
}

export function currentGuesser(match: Match): string {
  return match.players[guesserIndex(match)] ?? ''
}

/** Laps are numbered from 1; a lap ends once everyone has guessed once. */
export function currentLap(match: Match): number {
  return Math.floor(match.turns.length / Math.max(1, match.players.length)) + 1
}

/** Records the guesser's turn. A finished lap reshuffles the order if the game asks for it. */
export function addTurn(
  match: Match,
  result: TurnResult,
  random: RandomSource = Math.random,
): Match {
  const turns = [...match.turns, { ...result, player: guesserIndex(match) }]
  const lapDone = turns.length % match.players.length === 0
  const order = lapDone && match.shuffleOrder ? shuffle(match.order, random) : match.order
  return { ...match, turns, order }
}

/** Swaps the newest turn's result, for when the guesser fixes answers after the turn. */
export function replaceLastTurn(match: Match, result: TurnResult): Match {
  const last = match.turns.at(-1)
  if (!last) return match
  return { ...match, turns: [...match.turns.slice(0, -1), { ...result, player: last.player }] }
}

export function fastTurn(answers: readonly Answer[], duration: number): TurnResult {
  const words = answers.filter((answer) => answer.guessed).map((answer) => answer.word)
  return { guessed: words.length, ms: duration * 1000, words }
}

/** Yes or no: the player who guessed fastest in one lap, or null if nobody guessed. */
export function lapWinner(lap: readonly Turn[]): number | null {
  let best: Turn | undefined
  for (const turn of lap) {
    if (turn.guessed > 0 && (!best || turn.ms < best.ms)) best = turn
  }
  return best ? best.player : null
}

/** The lap that the newest turn finished, if it finished one. */
export function finishedLap(match: Match): Turn[] | null {
  const count = match.players.length
  const played = match.turns.length
  if (count === 0 || played === 0 || played % count !== 0) return null
  return match.turns.slice(played - count)
}

/** Points each turn of a lap earned: its words against the clock, the lap's point in yes or no. */
export function lapPoints(mode: Mode, lap: readonly Turn[]): number[] {
  const winner = mode === 'yesNo' ? lapWinner(lap) : null
  return lap.map((turn) => (mode === 'fast' ? turn.guessed : turn.player === winner ? 1 : 0))
}

/** Points per player, in seat order. */
export function matchScores(match: Match): number[] {
  const count = match.players.length
  const scores = match.players.map(() => 0)
  const award = (turns: readonly Turn[]) =>
    lapPoints(match.mode, turns).forEach((points, index) => {
      const player = turns[index]?.player ?? 0
      scores[player] = (scores[player] ?? 0) + points
    })
  if (match.mode === 'fast') award(match.turns)
  else {
    for (let start = 0; start + count <= match.turns.length; start += count) {
      award(match.turns.slice(start, start + count))
    }
  }
  return scores
}

export function scoreboard(match: Match): ScoredPlayer[] {
  const scores = matchScores(match)
  return match.players.map((name, index) => ({ name, score: scores[index] ?? 0 }))
}

/**
 * The game ends at the end of the lap in which someone reaches the target, so
 * everyone gets the same number of turns.
 */
export function isOver(match: Match): boolean {
  return finishedLap(match) !== null && Math.max(...matchScores(match)) >= match.target
}

/** Minutes and seconds, like 1:05. */
export function formatTime(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}
