import { describe, expect, it } from 'vitest'
import { QUESTIONS } from './questions'
import {
  back,
  CATEGORIES,
  choices,
  currentQuestion,
  isOver,
  pick,
  questionCount,
  skip,
  skippedCount,
  startGame,
  toggleAll,
  toggleCategory,
  type QuestionBank,
} from './wouldYouRather'

const bank: QuestionBank = {
  ...QUESTIONS.en,
  work: [],
  food: [
    ['Tea', 'Coffee'],
    ['Pizza', 'Sushi'],
  ],
  travel: [['Sea', 'Mountains']],
}
/** Never flips sides and keeps the deck in order. */
const steady = () => 0.99

describe('would you rather rules', () => {
  it('ships the same categories in every language, none of them empty', () => {
    for (const questions of Object.values(QUESTIONS)) {
      for (const category of CATEGORIES) expect(questions[category].length).toBeGreaterThan(0)
    }
    expect(questionCount(QUESTIONS.en, [...CATEGORIES])).toBe(
      questionCount(QUESTIONS.uk, [...CATEGORIES]),
    )
  })

  it('toggles categories in their usual order, or all at once', () => {
    expect(toggleCategory(['travel'], 'food')).toEqual(['food', 'travel'])
    expect(toggleCategory(['food', 'travel'], 'food')).toEqual(['travel'])
    expect(toggleAll(['food'])).toEqual([...CATEGORIES])
    expect(toggleAll([...CATEGORIES])).toEqual([])
  })

  it('deals only the chosen categories and needs at least one question', () => {
    expect(startGame(bank, ['food', 'travel'], steady)?.deck).toHaveLength(3)
    expect(startGame(bank, ['travel'], steady)?.deck).toEqual([
      { category: 'travel', a: 'Sea', b: 'Mountains' },
    ])
    expect(startGame(bank, ['work'])).toBeNull()
    expect(startGame(bank, [])).toBeNull()
  })

  it('shuffles which option is on top', () => {
    expect(startGame(bank, ['travel'], () => 0)?.deck[0]).toMatchObject({
      a: 'Mountains',
      b: 'Sea',
    })
  })

  it('plays through the deck, going back forgets the last answer', () => {
    const start = startGame(bank, ['food', 'travel'], steady)
    if (!start) throw new Error('expected a game')
    let game = pick(start, 'a')
    game = skip(game)
    expect(skippedCount(game)).toBe(1)
    game = back(game)
    expect(game.answers).toHaveLength(1)
    expect(currentQuestion(game)).toEqual(start.deck[1])
    game = pick(game, 'b')
    game = pick(game, 'b')
    expect(isOver(game)).toBe(true)
    expect(pick(game, 'a')).toBe(game)

    expect(choices(game).map(({ picked, other }) => `${picked} > ${other}`)).toEqual(
      start.deck.map((question, at) =>
        at === 0 ? `${question.a} > ${question.b}` : `${question.b} > ${question.a}`,
      ),
    )
  })

  it('cannot go back from the first question', () => {
    const game = startGame(bank, ['food'], steady)
    if (!game) throw new Error('expected a game')
    expect(back(game)).toBe(game)
  })
})
