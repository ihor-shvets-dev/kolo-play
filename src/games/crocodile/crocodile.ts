/**
 * Crocodile: one player looks at a secret word and acts it out without a
 * sound while the others guess. This module holds the rules as pure functions
 * over plain state, with no React, so they can be reused in the mobile app.
 */
import { shuffle, type RandomSource } from '../shared/shuffle'

export const LEVELS = ['easy', 'medium', 'hard'] as const
export type Level = (typeof LEVELS)[number]

export type WordList = Readonly<Record<Level, readonly string[]>>

export interface CrocodileState {
  level: Level
  /** Words guessed since the last reset. */
  score: number
  /** The word on the open card, or null while the card is face down. */
  current: string | null
  /** Words not yet drawn at each level, so nothing repeats until a deck runs out. */
  decks: Partial<Record<Level, string[]>>
}

export const initialState: CrocodileState = {
  level: 'easy',
  score: 0,
  current: null,
  decks: {},
}

export function isLevel(value: unknown): value is Level {
  return LEVELS.includes(value as Level)
}

/**
 * Draws the next word of the current level. A deck may hold words from
 * another language after the player switches, so only words still in `words`
 * count; an empty deck is refilled with a fresh shuffle.
 */
function draw(state: CrocodileState, words: WordList, random: RandomSource): CrocodileState {
  const pool = words[state.level]
  const allowed = new Set(pool)
  let deck = (state.decks[state.level] ?? []).filter((word) => allowed.has(word))
  if (deck.length === 0) deck = shuffle(pool, random)

  const current = deck[deck.length - 1] ?? null
  return { ...state, current, decks: { ...state.decks, [state.level]: deck.slice(0, -1) } }
}

/** Turns the card face up. Does nothing if it is already open. */
export function reveal(
  state: CrocodileState,
  words: WordList,
  random: RandomSource = Math.random,
): CrocodileState {
  return state.current === null ? draw(state, words, random) : state
}

/** Swaps the open word for another one, e.g. when it is too hard to show. */
export function skip(
  state: CrocodileState,
  words: WordList,
  random: RandomSource = Math.random,
): CrocodileState {
  return draw(state, words, random)
}

/** The table guessed the word: score a point and turn the card face down for the next player. */
export function markGuessed(state: CrocodileState): CrocodileState {
  if (state.current === null) return state
  return { ...state, score: state.score + 1, current: null }
}

/** Changes difficulty. An open card gets a new word from the chosen level right away. */
export function chooseLevel(
  state: CrocodileState,
  level: Level,
  words: WordList,
  random: RandomSource = Math.random,
): CrocodileState {
  const next = { ...state, level }
  return state.current === null ? next : draw(next, words, random)
}

/** Clears the score and reshuffles every deck. Keeps the chosen level. */
export function reset(state: CrocodileState): CrocodileState {
  return { ...initialState, level: state.level }
}
