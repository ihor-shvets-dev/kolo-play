import { shuffle, type RandomSource } from '../shared/shuffle'

/**
 * «Те чи те»: two options, one choice. No "both", no "neither". The table
 * goes through a shuffled deck of questions and taps the side they pick.
 * Pure rules only; the screens live in src/pages/WouldYouRatherPage.
 */

export const CATEGORIES = [
  'food',
  'powers',
  'price',
  'hard',
  'travel',
  'life',
  'weird',
  'work',
  'tech',
  'fun',
  'people',
  'time',
  'kids',
  'holidays',
] as const
export type Category = (typeof CATEGORIES)[number]

export const CATEGORY_EMOJI: Readonly<Record<Category, string>> = {
  food: '🍕',
  powers: '🦸',
  price: '💸',
  hard: '🤯',
  travel: '✈️',
  life: '🧠',
  weird: '🤪',
  work: '💼',
  tech: '📱',
  fun: '🎬',
  people: '💞',
  time: '⏳',
  kids: '🧸',
  holidays: '🎄',
}

export type Pair = readonly [string, string]
export type QuestionBank = Readonly<Record<Category, readonly Pair[]>>

/** 'a' is the top half of the screen, 'b' the bottom. */
export type Side = 'a' | 'b'

export interface Question {
  category: Category
  a: string
  b: string
}

export interface Game {
  deck: Question[]
  /** The question on screen. Equal to deck.length once every question is answered. */
  index: number
  /** One entry per answered question: the side picked, or null if skipped. */
  answers: (Side | null)[]
}

export interface Choice {
  category: Category
  side: Side
  picked: string
  other: string
}

export function toggleCategory(selected: readonly Category[], category: Category): Category[] {
  return selected.includes(category)
    ? selected.filter((item) => item !== category)
    : CATEGORIES.filter((item) => item === category || selected.includes(item))
}

/** Selects every category, or none if all are already selected. */
export function toggleAll(selected: readonly Category[]): Category[] {
  return selected.length === CATEGORIES.length ? [] : [...CATEGORIES]
}

export function questionCount(bank: QuestionBank, selected: readonly Category[]): number {
  return selected.reduce((sum, category) => sum + bank[category].length, 0)
}

/** Shuffles the chosen questions and which option goes on top, so no side is "the usual one". */
export function startGame(
  bank: QuestionBank,
  selected: readonly Category[],
  random: RandomSource = Math.random,
): Game | null {
  const questions = selected.flatMap((category) =>
    bank[category].map(([first, second]): Question => {
      const flip = random() < 0.5
      return { category, a: flip ? second : first, b: flip ? first : second }
    }),
  )
  if (questions.length === 0) return null
  return { deck: shuffle(questions, random), index: 0, answers: [] }
}

export function currentQuestion(game: Game): Question | null {
  return game.deck[game.index] ?? null
}

export function isOver(game: Game): boolean {
  return game.index >= game.deck.length
}

function answer(game: Game, side: Side | null): Game {
  if (isOver(game)) return game
  return { ...game, index: game.index + 1, answers: [...game.answers.slice(0, game.index), side] }
}

export const pick = (game: Game, side: Side): Game => answer(game, side)
export const skip = (game: Game): Game => answer(game, null)

/** Goes back one question and forgets its answer. */
export function back(game: Game): Game {
  if (game.index === 0) return game
  const index = game.index - 1
  return { ...game, index, answers: game.answers.slice(0, index) }
}

/** What the table chose, in the order they played. */
export function choices(game: Game): Choice[] {
  return game.answers.flatMap((side, at) => {
    const question = game.deck[at]
    if (side === null || !question) return []
    const [picked, other] = side === 'a' ? [question.a, question.b] : [question.b, question.a]
    return [{ category: question.category, side, picked, other }]
  })
}

export function skippedCount(game: Game): number {
  return game.answers.filter((side) => side === null).length
}
