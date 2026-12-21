/**
 * Crocodile: one player looks at a secret word and acts it out without a
 * sound while the others guess. Whoever guesses gets a point and acts next,
 * and the first to the target wins.
 * This module holds the rules as pure functions over plain state, with no
 * React, so they can be reused in the mobile app.
 */
import { wordPool, type Difficulty, type WordList } from '../shared/difficulty'
import { shuffle, type RandomSource } from '../shared/shuffle'
import { clampTarget } from '../shared/target'

export {
  DIFFICULTIES,
  isDifficulty,
  LEVELS,
  type Difficulty,
  type Level,
  type WordList,
} from '../shared/difficulty'

export const MIN_PLAYERS = 3

/**
 * `players`: everyone for themselves, whoever guesses acts next.
 * `teams`: teams take timed turns, like Alias (see games/alias).
 */
export const MODES = ['players', 'teams'] as const
export type Mode = (typeof MODES)[number]

export interface Player {
  name: string
  score: number
}

/** `setup`: picking players and settings. `play`: the card table. `over`: the results. */
export type Phase = 'setup' | 'play' | 'over'

export interface CrocodileState {
  mode: Mode
  phase: Phase
  difficulty: Difficulty
  /** Points to win. */
  target: number
  players: Player[]
  /** Index of the player acting out the word. */
  actor: number
  /** The word being acted out, or null until its card is first opened. */
  current: string | null
  /** The card is face up. The actor can turn it back down and still keep the word. */
  open: boolean
  /** Words not yet drawn at each difficulty, so nothing repeats until a deck runs out. */
  decks: Partial<Record<Difficulty, string[]>>
}

export const initialState: CrocodileState = {
  mode: 'players',
  phase: 'setup',
  difficulty: 'easy',
  target: 10,
  players: [],
  actor: 0,
  current: null,
  open: false,
  decks: {},
}

export function isMode(value: unknown): value is Mode {
  return MODES.includes(value as Mode)
}

/**
 * Draws the next word at the chosen difficulty. A deck may hold words from
 * another language after the player switches, so only words still in `words`
 * count; an empty deck is refilled with a fresh shuffle.
 */
function draw(state: CrocodileState, words: WordList, random: RandomSource): CrocodileState {
  const { difficulty } = state
  const pool = wordPool(words, difficulty)
  const allowed = new Set(pool)
  let deck = (state.decks[difficulty] ?? []).filter((word) => allowed.has(word))
  if (deck.length === 0) deck = shuffle(pool, random)

  const current = deck[deck.length - 1] ?? null
  return {
    ...state,
    current,
    open: true,
    decks: { ...state.decks, [difficulty]: deck.slice(0, -1) },
  }
}

/**
 * Turns the card over. The first time up draws a word; after that the card shows and
 * hides the same word, so the phone can lie on the table while the actor plays.
 */
export function flip(
  state: CrocodileState,
  words: WordList,
  random: RandomSource = Math.random,
): CrocodileState {
  if (state.current === null) return draw(state, words, random)
  return { ...state, open: !state.open }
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
    open: false,
  }
}

/**
 * `guesser` named the word: they get a point, act out the next one, and the
 * card turns face down. Reaching the target ends the game. The actor can't
 * guess their own word.
 */
export function markGuessed(state: CrocodileState, guesser: number): CrocodileState {
  if (state.current === null || guesser === state.actor || !state.players[guesser]) return state
  const players = state.players.map((player, index) =>
    index === guesser ? { ...player, score: player.score + 1 } : player,
  )
  const won = (players[guesser]?.score ?? 0) >= state.target
  return {
    ...state,
    players,
    actor: guesser,
    current: null,
    open: false,
    phase: won ? 'over' : 'play',
  }
}

/** Ends the game and shows the results. An open word is put back. */
export function endGame(state: CrocodileState): CrocodileState {
  return { ...state, phase: 'over', current: null, open: false }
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
  return { ...state, phase: 'setup', current: null, open: false }
}

/** Picks the word difficulty, during setup. */
export function setDifficulty(state: CrocodileState, difficulty: Difficulty): CrocodileState {
  return { ...state, difficulty }
}

/** Sets the points to win, during setup. */
export function setTarget(state: CrocodileState, target: number): CrocodileState {
  return { ...state, target: clampTarget(target) }
}

/** Switches between playing as players and as teams. */
export function setMode(state: CrocodileState, mode: Mode): CrocodileState {
  return { ...state, mode }
}
