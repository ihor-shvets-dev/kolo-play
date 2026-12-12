/**
 * Crocodile: one player looks at a secret word and acts it out without a
 * sound while the others guess. Whoever guesses gets a point and acts next.
 * This module holds the rules as pure functions over plain state, with no
 * React, so they can be reused in the mobile app.
 */
import { shuffle, type RandomSource } from '../shared/shuffle'

export const LEVELS = ['easy', 'medium', 'hard'] as const
export type Level = (typeof LEVELS)[number]

export type WordList = Readonly<Record<Level, readonly string[]>>

export const MIN_PLAYERS = 3

export interface Player {
  name: string
  score: number
}

/** `setup`: picking players. `play`: the card table. `over`: the results. */
export type Phase = 'setup' | 'play' | 'over'

export interface CrocodileState {
  phase: Phase
  level: Level
  players: Player[]
  /** Index of the player acting out the word. */
  actor: number
  /** The word on the open card, or null while the card is face down. */
  current: string | null
  /** Words not yet drawn at each level, so nothing repeats until a deck runs out. */
  decks: Partial<Record<Level, string[]>>
}

export const initialState: CrocodileState = {
  phase: 'setup',
  level: 'easy',
  players: [],
  actor: 0,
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

/** Starts a game with these names, everyone on zero. The first player acts first. */
export function startGame(state: CrocodileState, names: readonly string[]): CrocodileState {
  return {
    ...state,
    phase: 'play',
    players: names.map((name) => ({ name, score: 0 })),
    actor: 0,
    current: null,
  }
}

/**
 * `guesser` named the word: they get a point, act out the next one, and the
 * card turns face down. The actor can't guess their own word.
 */
export function markGuessed(state: CrocodileState, guesser: number): CrocodileState {
  if (state.current === null || guesser === state.actor || !state.players[guesser]) return state
  return {
    ...state,
    players: state.players.map((player, index) =>
      index === guesser ? { ...player, score: player.score + 1 } : player,
    ),
    actor: guesser,
    current: null,
  }
}

/** Ends the game and shows the results. An open word is put back. */
export function endGame(state: CrocodileState): CrocodileState {
  return { ...state, phase: 'over', current: null }
}

/** Same players, scores back to zero. */
export function playAgain(state: CrocodileState): CrocodileState {
  return startGame(
    state,
    state.players.map((player) => player.name),
  )
}

/** Back to the player list. */
export function changePlayers(state: CrocodileState): CrocodileState {
  return { ...state, phase: 'setup', current: null }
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
