/**
 * Guess the Word: the table guesses a hidden word one letter at a time.
 * Right letters appear in their places, wrong ones are counted. There is no
 * losing: the fun is in guessing it with as few misses as possible.
 *
 * Pure functions over plain state, no React, so the rules can be reused in the
 * mobile app. Randomness is injected for deterministic tests.
 */
import { shuffle, type RandomSource } from '../shared/shuffle'

export const THEMES = [
  'animals',
  'food',
  'home',
  'nature',
  'transport',
  'jobs',
  'sport',
  'school',
  'clothes',
  'space',
] as const
export type ThemeId = (typeof THEMES)[number]

export const THEME_EMOJI: Readonly<Record<ThemeId, string>> = {
  animals: '🐘',
  food: '🥟',
  home: '🛋️',
  nature: '🌈',
  transport: '🚲',
  jobs: '👩‍🚒',
  sport: '⚽',
  school: '🎒',
  clothes: '👕',
  space: '🚀',
}

export type WordBank = Readonly<Record<ThemeId, readonly string[]>>

/** A theme to draw from, or `null` for a random word from any theme. */
export type ThemeChoice = ThemeId | null

/** The letters a word can use and how the on-screen keyboard lays them out. */
export interface Alphabet {
  letters: readonly string[]
  rows: readonly string[]
}

export const MIN_PLAYERS = 2
export const MIN_OWN_LETTERS = 2
export const MAX_OWN_LENGTH = 30

export interface Round {
  /** The word in capitals, as shown on the board. */
  word: string
  /** Where the word came from; `own` means a player typed it in. */
  theme: ThemeId | 'own'
  guessed: string[]
  wrong: string[]
  over: boolean
  /** Someone named the whole word, so the host opened it at once. */
  whole: boolean
}

/** Words not yet drawn for each theme choice (`all` for random), so nothing repeats too soon. */
export type Decks = Partial<Record<ThemeId | 'all', { word: string; theme: ThemeId }[]>>

const APOSTROPHES = /[’ʼ'`‘]/g

/** Capitals, one kind of apostrophe, single spaces, no spaces around hyphens. */
export function normalize(word: string): string {
  return word
    .trim()
    .toLocaleUpperCase()
    .replace(APOSTROPHES, 'ʼ')
    .replace(/\s+/g, ' ')
    .replace(/\s*-\s*/g, '-')
}

export function isLetter(alphabet: Alphabet, char: string): boolean {
  return alphabet.letters.includes(char)
}

export function startRound(word: string, theme: Round['theme']): Round {
  return { word: normalize(word), theme, guessed: [], wrong: [], over: false, whole: false }
}

/** Draws the next word for a theme choice, refilling its deck with a fresh shuffle when empty. */
export function drawWord(
  decks: Decks,
  choice: ThemeChoice,
  bank: WordBank,
  random: RandomSource = Math.random,
): { round: Round; decks: Decks } {
  const key = choice ?? 'all'
  const pool = (choice ? [choice] : THEMES).flatMap((theme) =>
    bank[theme].map((word) => ({ word, theme })),
  )
  const allowed = new Set(pool.map((entry) => `${entry.theme}:${entry.word}`))
  let deck = (decks[key] ?? []).filter((entry) => allowed.has(`${entry.theme}:${entry.word}`))
  if (deck.length === 0) deck = shuffle(pool, random)

  const next = deck[deck.length - 1] ?? pool[0]
  if (!next) throw new Error('The word bank is empty')
  return { round: startRound(next.word, next.theme), decks: { ...decks, [key]: deck.slice(0, -1) } }
}

/**
 * Draws the next word from the chosen themes, every word equally likely.
 * No themes, or all of them, means any word.
 */
export function drawFromThemes(
  decks: Decks,
  themes: readonly ThemeId[],
  bank: WordBank,
  random: RandomSource = Math.random,
): { round: Round; decks: Decks } {
  if (themes.length === 0 || THEMES.every((theme) => themes.includes(theme))) {
    return drawWord(decks, null, bank, random)
  }
  const total = themes.reduce((sum, theme) => sum + bank[theme].length, 0)
  let pick = random() * total
  const theme = themes.find((candidate) => (pick -= bank[candidate].length) < 0) ?? themes[0]
  return drawWord(decks, theme ?? null, bank, random)
}

/** Letters still hidden, ignoring spaces, hyphens and apostrophes. */
export function hiddenLetters(round: Round, alphabet: Alphabet): string[] {
  return [...new Set([...round.word])].filter(
    (char) => isLetter(alphabet, char) && !round.guessed.includes(char),
  )
}

export function letterCount(round: Round, alphabet: Alphabet): number {
  return [...round.word].filter((char) => isLetter(alphabet, char)).length
}

/** Tries a letter. Ignored once the word is solved or if the letter was already tried. */
export function guess(round: Round, letter: string, alphabet: Alphabet): Round {
  const char = letter.toLocaleUpperCase()
  if (round.over || !isLetter(alphabet, char)) return round
  if (round.guessed.includes(char) || round.wrong.includes(char)) return round
  if (!round.word.includes(char)) return { ...round, wrong: [...round.wrong, char] }

  const next = { ...round, guessed: [...round.guessed, char] }
  return hiddenLetters(next, alphabet).length === 0 ? { ...next, over: true } : next
}

/**
 * The host confirms someone said the whole word: the round is won and the
 * rest of the word opens. `guessed` keeps only the letters tried one by one.
 */
export function guessWhole(round: Round): Round {
  return round.over ? round : { ...round, over: true, whole: true }
}

export type OwnWordError = 'tooShort' | 'badCharacters'

/** Checks a word a player typed in: enough letters, and only letters, spaces, hyphens, apostrophes. */
export function checkOwnWord(input: string, alphabet: Alphabet): OwnWordError | null {
  const word = normalize(input)
  const chars = [...word]
  if (chars.filter((char) => isLetter(alphabet, char)).length < MIN_OWN_LETTERS) return 'tooShort'
  const allowed = (char: string) =>
    isLetter(alphabet, char) || char === ' ' || char === '-' || char === 'ʼ'
  return chars.every(allowed) ? null : 'badCharacters'
}
