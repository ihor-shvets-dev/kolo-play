/**
 * Word difficulty for the word games (Alias, Crocodile): three levels of words,
 * plus "mix", which draws from all of them.
 */

export const LEVELS = ['easy', 'medium', 'hard'] as const
export type Level = (typeof LEVELS)[number]
export const DIFFICULTIES = [...LEVELS, 'mix'] as const
export type Difficulty = (typeof DIFFICULTIES)[number]

/** A game's words, by level. */
export type WordList = Readonly<Record<Level, readonly string[]>>

export function isDifficulty(value: unknown): value is Difficulty {
  return DIFFICULTIES.includes(value as Difficulty)
}

/** Every word a difficulty can draw from. */
export function wordPool(words: WordList, difficulty: Difficulty): readonly string[] {
  return difficulty === 'mix' ? LEVELS.flatMap((level) => words[level]) : words[difficulty]
}

/** Which level a word comes from, e.g. to label a word drawn in "mix". */
export function levelOf(words: WordList, word: string): Level | null {
  return LEVELS.find((level) => words[level].includes(word)) ?? null
}
