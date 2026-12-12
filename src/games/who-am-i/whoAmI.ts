import { shuffle, type RandomSource } from '../shared/shuffle'

/**
 * «Хто я?»: everyone but the guesser sees a word on the phone.
 * - Against the clock: the others explain, the guesser names as many words as
 *   possible before time runs out.
 * - Yes or no: one word, the guesser asks yes/no questions and a stopwatch
 *   measures how long it takes.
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
export const DURATIONS = [30, 60, 90, 120] as const

export const MAX_NAME_LENGTH = 24
export const MAX_CUSTOM_LENGTH = 2000
const MAX_WORD_LENGTH = 40
/** Enough for a long evening; the oldest rounds drop off after that. */
const MAX_BOARD = 200
const MAX_USED = 1000

export type WordLists = Readonly<Record<Category, readonly string[]>>

export interface Settings {
  topics: Topic[]
  /** Round length in seconds, for the "against the clock" mode. */
  duration: number
  /** The players' own words, separated by commas or new lines. */
  custom: string
  /** Who is guessing, shown on the scoreboard. Optional. */
  name: string
}

export const defaultSettings: Settings = {
  topics: ['animals', 'food', 'things', 'heroes'],
  duration: 60,
  custom: '',
  name: '',
}

export interface Answer {
  word: string
  guessed: boolean
}

/** One line on tonight's scoreboard. */
export type Result =
  | { mode: 'fast'; name: string; duration: number; guessed: number }
  | { mode: 'yesNo'; name: string; word: string; guessed: boolean; ms: number }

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

export function fastResult(settings: Settings, answers: readonly Answer[]): Result {
  return {
    mode: 'fast',
    name: settings.name,
    duration: settings.duration,
    guessed: countGuessed(answers),
  }
}

export function addResult(board: readonly Result[], result: Result): Result[] {
  return [...board, result].slice(-MAX_BOARD)
}

/** Swaps the newest result, for when the guesser fixes answers after the round. */
export function replaceLastResult(board: readonly Result[], result: Result): Result[] {
  return board.length === 0 ? [result] : [...board.slice(0, -1), result]
}

/** One player's evening: points, yes/no time (the tie-break) and rounds played. */
export interface Total {
  name: string
  /** Words guessed in fast rounds, plus 1 for each word guessed in yes/no. */
  score: number
  /** Time spent on guessed yes/no words. Less is better when points are tied. */
  time: number
  rounds: number
}

/** Adds up the scoreboard per player, in the order they first played. */
export function totals(board: readonly Result[]): Total[] {
  const byName = new Map<string, Total>()
  for (const result of board) {
    const total = byName.get(result.name) ?? { name: result.name, score: 0, time: 0, rounds: 0 }
    const points = result.mode === 'fast' ? result.guessed : result.guessed ? 1 : 0
    const time = result.mode === 'yesNo' && result.guessed ? result.ms : 0
    byName.set(result.name, {
      ...total,
      score: total.score + points,
      time: total.time + time,
      rounds: total.rounds + 1,
    })
  }
  return [...byName.values()]
}

/** Whoever guesses after `current`, round the table. */
export function nextGuesser(names: readonly string[], current: string): string {
  const index = names.indexOf(current)
  return names[(index + 1) % names.length] ?? current
}

/** Minutes and seconds, like 1:05. */
export function formatTime(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}
