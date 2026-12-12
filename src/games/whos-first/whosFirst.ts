/**
 * Who's First: open a letter card, then a category card. Everyone races to
 * say a word that starts with that letter and fits the category, and the
 * first to do so gets a point. First to the target wins.
 *
 * Pure functions over plain state, no React, so the rules can be reused in the
 * mobile app. Randomness is injected for deterministic tests.
 */
import { shuffle, type RandomSource } from '../shared/shuffle'
import { CATEGORIES, GROUPS, type CategoryId, type GroupId } from './categories/bank'

export const MIN_PLAYERS = 2
export const MAX_PLAYERS = 12
export const MIN_TARGET = 1
export const MAX_TARGET = 99
export const TARGET_PRESETS = [5, 10, 15, 20] as const

/** Letters for each language: common ones, plus rare ones that can be switched on. */
export interface Alphabet {
  common: readonly string[]
  hard: readonly string[]
}

export interface Settings {
  playerNames: string[]
  target: number
  hardLetters: boolean
  groups: GroupId[]
}

export const defaultSettings: Settings = {
  playerNames: ['', ''],
  target: 10,
  hardLetters: false,
  groups: [...GROUPS],
}

export interface Player {
  name: string
  score: number
}

/** 0: both cards face down. 1: letter open. 2: both open, players race. */
export type Phase = 0 | 1 | 2

export interface Award {
  player: number
  round: number
  letter: string
  category: CategoryId
}

export interface Game {
  players: Player[]
  target: number
  hardLetters: boolean
  groups: GroupId[]
  round: number
  phase: Phase
  letter: string
  category: CategoryId
  /** Cards not yet drawn, so nothing repeats until a deck runs out. */
  letterDeck: string[]
  categoryDeck: CategoryId[]
  /** Points given so far, newest last, so a mistaken one can be undone. */
  history: Award[]
  /** Set when someone reaches the target or the players stop early. */
  over: boolean
  endedEarly: boolean
}

export type SetupError = 'duplicateNames' | 'noGroups'

export function clampTarget(value: number): number {
  return Math.min(MAX_TARGET, Math.max(MIN_TARGET, Math.round(value)))
}

export function lettersFor(alphabet: Alphabet, hardLetters: boolean): string[] {
  return hardLetters ? [...alphabet.common, ...alphabet.hard] : [...alphabet.common]
}

export function categoriesIn(groups: readonly GroupId[]): CategoryId[] {
  return CATEGORIES.filter((category) => groups.includes(category.group)).map(
    (category) => category.id,
  )
}

export function toggleGroup(groups: readonly GroupId[], group: GroupId): GroupId[] {
  return groups.includes(group) ? groups.filter((id) => id !== group) : [...groups, group]
}

/** Names as they will be shown: blanks become a default like "Player 2". */
export function resolveNames(
  names: readonly string[],
  defaultName: (number: number) => string,
): string[] {
  return names.map((name, index) => name.trim() || defaultName(index + 1))
}

export function checkNames(names: readonly string[]): SetupError | null {
  const lower = names.map((name) => name.toLocaleLowerCase())
  return new Set(lower).size === lower.length ? null : 'duplicateNames'
}

export function checkSetup(settings: Settings, names: readonly string[]): SetupError | null {
  return checkNames(names) ?? (settings.groups.length === 0 ? 'noGroups' : null)
}

/**
 * Takes the top card of `deck`, keeping only cards still in `pool` (the
 * language or settings may have changed). An empty deck is reshuffled, with
 * the card just shown moved to the bottom so it never comes up twice in a row.
 */
function drawFrom<T>(
  deck: readonly T[],
  pool: readonly T[],
  last: T | null,
  random: RandomSource,
): [T, T[]] {
  const allowed = new Set(pool)
  let next = deck.filter((card) => allowed.has(card))
  if (next.length === 0) {
    next = shuffle(pool, random)
    if (next.length > 1 && next[next.length - 1] === last) {
      next = [next[next.length - 1] as T, ...next.slice(0, -1)]
    }
  }
  const card = next[next.length - 1] ?? (pool[0] as T)
  return [card, next.slice(0, -1)]
}

function drawLetter(game: Game, alphabet: Alphabet, random: RandomSource): Game {
  const pool = lettersFor(alphabet, game.hardLetters)
  const [letter, letterDeck] = drawFrom(game.letterDeck, pool, game.letter, random)
  return { ...game, letter, letterDeck }
}

function drawCategory(game: Game, random: RandomSource): Game {
  const pool = categoriesIn(game.groups)
  const [category, categoryDeck] = drawFrom(game.categoryDeck, pool, game.category, random)
  return { ...game, category, categoryDeck }
}

export function startGame(
  settings: Settings,
  names: readonly string[],
  alphabet: Alphabet,
  random: RandomSource = Math.random,
): Game {
  const game: Game = {
    players: names.map((name) => ({ name, score: 0 })),
    target: settings.target,
    hardLetters: settings.hardLetters,
    groups: [...settings.groups],
    round: 1,
    phase: 0,
    letter: '',
    category: CATEGORIES[0].id,
    letterDeck: [],
    categoryDeck: [],
    history: [],
    over: false,
    endedEarly: false,
  }
  return drawCategory(drawLetter(game, alphabet, random), random)
}

/** Opens the next card: the letter first, then the category. */
export function reveal(game: Game): Game {
  if (game.over || game.phase === 2) return game
  return { ...game, phase: game.phase === 0 ? 1 : 2 }
}

/** Swaps the open letter for another one. */
export function swapLetter(game: Game, alphabet: Alphabet, random: RandomSource = Math.random) {
  return game.phase >= 1 && !game.over ? drawLetter(game, alphabet, random) : game
}

/** Swaps the open category for another one. */
export function swapCategory(game: Game, random: RandomSource = Math.random): Game {
  return game.phase === 2 && !game.over ? drawCategory(game, random) : game
}

/** Nobody got it: close both cards and deal a new pair. */
export function skip(game: Game, alphabet: Alphabet, random: RandomSource = Math.random): Game {
  if (game.over) return game
  const next = { ...game, round: game.round + 1, phase: 0 as const }
  return drawCategory(drawLetter(next, alphabet, random), random)
}

/** Gives the round's point to `player`. Reaching the target ends the game. */
export function award(
  game: Game,
  player: number,
  alphabet: Alphabet,
  random: RandomSource = Math.random,
): Game {
  if (game.over || game.phase !== 2 || !game.players[player]) return game
  const players = game.players.map((entry, index) =>
    index === player ? { ...entry, score: entry.score + 1 } : entry,
  )
  const history = [
    ...game.history,
    { player, round: game.round, letter: game.letter, category: game.category },
  ]
  const scored = { ...game, players, history }
  if ((players[player]?.score ?? 0) >= game.target) return { ...scored, over: true }
  return skip(scored, alphabet, random)
}

/** Takes back the last point and returns to that round with both cards open. */
export function undo(game: Game): Game {
  const last = game.history[game.history.length - 1]
  if (!last) return game
  return {
    ...game,
    players: game.players.map((entry, index) =>
      index === last.player ? { ...entry, score: entry.score - 1 } : entry,
    ),
    history: game.history.slice(0, -1),
    round: last.round,
    letter: last.letter,
    category: last.category,
    phase: 2,
    over: false,
    endedEarly: false,
  }
}

export function endEarly(game: Game): Game {
  return { ...game, over: true, endedEarly: true }
}

/** Back to the table after ending early. */
export function resume(game: Game): Game {
  return game.endedEarly ? { ...game, over: false, endedEarly: false } : game
}

/** Same players and settings, scores back to zero. */
export function rematch(game: Game, alphabet: Alphabet, random: RandomSource = Math.random): Game {
  return startGame(
    { playerNames: [], target: game.target, hardLetters: game.hardLetters, groups: game.groups },
    game.players.map((player) => player.name),
    alphabet,
    random,
  )
}

/** Indexes of every player tied for the top score. */
export function leaders(game: Game): number[] {
  const top = Math.max(...game.players.map((player) => player.score))
  return game.players.flatMap((player, index) => (player.score === top ? [index] : []))
}

export interface Standing {
  player: number
  place: number
}

/** Players by score. Tied players share a place (1, 2, 2, 4). */
export function standings(game: Game): Standing[] {
  const score = (index: number) => game.players[index]?.score ?? 0
  const sorted = game.players.map((_, index) => index).sort((a, b) => score(b) - score(a))
  return sorted.map((player) => ({
    player,
    place: 1 + sorted.filter((other) => score(other) > score(player)).length,
  }))
}

/** Rounds actually played: when ending early, the open round doesn't count. */
export function roundsPlayed(game: Game): number {
  return game.endedEarly ? Math.max(0, game.round - 1) : game.round
}
