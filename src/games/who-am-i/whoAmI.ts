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
export const MODES: readonly Mode[] = ['fast', 'yesNo']
export const DURATIONS = [30, 60, 90, 120] as const
/** Points needed to win: words in the timed mode, fastest laps in yes or no. */
export const TARGETS: Readonly<Record<Mode, readonly number[]>> = {
  fast: [10, 15, 20, 30],
  yesNo: [3, 5, 7, 10],
}

export const MAX_CUSTOM_LENGTH = 2000
const MAX_WORD_LENGTH = 40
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
}

export const defaultSettings: Settings = {
  mode: 'fast',
  topics: ['animals', 'food', 'things', 'heroes'],
  duration: 60,
  custom: '',
  targets: { fast: 15, yesNo: 3 },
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

/** How one turn went: words guessed (0 or 1 in yes or no) and the time it took. */
export interface Turn {
  guessed: number
  ms: number
}

export interface Match {
  mode: Mode
  target: number
  /** Players in the order they guess. */
  players: string[]
  turns: Turn[]
}

/** A new game: a random player guesses first, then the phone goes round the table. */
export function startMatch(
  names: readonly string[],
  mode: Mode,
  target: number,
  random: RandomSource = Math.random,
): Match {
  const first = Math.floor(random() * names.length)
  return {
    mode,
    target,
    players: [...names.slice(first), ...names.slice(0, first)],
    turns: [],
  }
}

/** The same players and settings, starting over from zero. */
export function rematch(match: Match, random: RandomSource = Math.random): Match {
  return startMatch(match.players, match.mode, match.target, random)
}

export function guesserIndex(match: Match): number {
  return match.turns.length % Math.max(1, match.players.length)
}

export function currentGuesser(match: Match): string {
  return match.players[guesserIndex(match)] ?? ''
}

/** Laps are numbered from 1; a lap ends once everyone has guessed once. */
export function currentLap(match: Match): number {
  return Math.floor(match.turns.length / Math.max(1, match.players.length)) + 1
}

export function addTurn(match: Match, turn: Turn): Match {
  return { ...match, turns: [...match.turns, turn] }
}

/** Swaps the newest turn, for when the guesser fixes answers after the turn. */
export function replaceLastTurn(match: Match, turn: Turn): Match {
  return { ...match, turns: [...match.turns.slice(0, -1), turn] }
}

export function fastTurn(answers: readonly Answer[], duration: number): Turn {
  return { guessed: countGuessed(answers), ms: duration * 1000 }
}

/** Yes or no: who guessed fastest in one lap, or null if nobody guessed. */
export function lapWinner(lap: readonly Turn[]): number | null {
  let best: number | null = null
  lap.forEach((turn, index) => {
    const bestTurn = best === null ? undefined : lap[best]
    if (turn.guessed > 0 && (!bestTurn || turn.ms < bestTurn.ms)) best = index
  })
  return best
}

/** The lap that the newest turn finished, if it finished one. */
export function finishedLap(match: Match): Turn[] | null {
  const count = match.players.length
  const played = match.turns.length
  if (count === 0 || played === 0 || played % count !== 0) return null
  return match.turns.slice(played - count)
}

/** Points per player, in play order. */
export function matchScores(match: Match): number[] {
  const count = match.players.length
  const scores = match.players.map(() => 0)
  if (match.mode === 'fast') {
    match.turns.forEach((turn, index) => {
      scores[index % count] = (scores[index % count] ?? 0) + turn.guessed
    })
    return scores
  }
  for (let start = 0; start + count <= match.turns.length; start += count) {
    const winner = lapWinner(match.turns.slice(start, start + count))
    if (winner !== null) scores[winner] = (scores[winner] ?? 0) + 1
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
