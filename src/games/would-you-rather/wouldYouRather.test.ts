import { describe, expect, it } from 'vitest'
import { QUESTIONS } from './questions'
import {
  back,
  CATEGORIES,
  answeredCount,
  currentQuestion,
  finish,
  isOver,
  isRounds,
  matches,
  pick,
  playerMatches,
  questionCount,
  skip,
  startGame,
  turnPlayer,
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
const THREE = ['Olya', 'Petro', 'Ira']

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

  it('deals only the chosen categories, needs a question and two players', () => {
    expect(startGame(bank, ['food', 'travel'], THREE, 10, false, steady)?.deck).toHaveLength(3)
    expect(startGame(bank, ['travel'], THREE, 10, false, steady)?.deck).toEqual([
      { category: 'travel', a: 'Sea', b: 'Mountains' },
    ])
    expect(startGame(bank, ['work'], THREE, 10)).toBeNull()
    expect(startGame(bank, [], THREE, 10)).toBeNull()
    expect(startGame(bank, ['food'], ['Olya'], 10)).toBeNull()
  })

  it('asks only as many questions as the game is set to', () => {
    expect(startGame(bank, ['food', 'travel'], THREE, 2, false, steady)?.deck).toHaveLength(2)
    expect(isRounds(20)).toBe(true)
    expect(isRounds(15)).toBe(false)
  })

  it('can put either option first', () => {
    expect(startGame(bank, ['travel'], THREE, 10, false, () => 0)?.deck[0]).toMatchObject({
      a: 'Mountains',
      b: 'Sea',
    })
  })

  it('lets every player pick, moving the first picker one seat on per question', () => {
    const start = startGame(bank, ['food'], THREE, 10, false, steady)
    if (!start) throw new Error('no game')
    expect(turnPlayer(start)).toBe(0)
    let game = pick(start, 'a')
    expect(turnPlayer(game)).toBe(1)
    game = pick(pick(game, 'b'), 'b')
    expect(game.index).toBe(1)
    expect(game.answers).toEqual([['a', 'b', 'b']])
    // Petro picks first now, then Ira, then Olya.
    expect(turnPlayer(game)).toBe(1)
    game = pick(pick(pick(game, 'a'), 'b'), 'a')
    expect(game.answers[1]).toEqual(['a', 'a', 'b'])
    expect(isOver(game)).toBe(true)
    expect(currentQuestion(game)).toBeNull()
  })

  it('takes picks back one at a time, across questions', () => {
    const start = startGame(bank, ['food'], THREE, 10, false, steady)
    if (!start) throw new Error('no game')
    expect(back(start)).toBe(start)
    const done = pick(pick(pick(start, 'a'), 'b'), 'b')
    const undone = back(done)
    expect(undone).toMatchObject({ index: 0, answers: [], picks: ['a', 'b'] })
    expect(turnPlayer(undone)).toBe(2)
    expect(back(pick(done, 'a'))).toEqual(done)
    const skipped = skip(start)
    expect(back(skipped)).toMatchObject({ index: 0, answers: [], picks: [] })
  })

  it('can shuffle who picks first on every question', () => {
    const shuffled = startGame(bank, ['food', 'travel'], THREE, 10, true, () => 0)
    if (!shuffled) throw new Error('no game')
    // A random source of 0 turns [0, 1, 2] into [1, 2, 0].
    expect(shuffled.orders).toEqual([
      [1, 2, 0],
      [1, 2, 0],
      [1, 2, 0],
    ])
    expect(turnPlayer(shuffled)).toBe(1)
    const done = pick(pick(pick(shuffled, 'a'), 'b'), 'b')
    // Sides are stored by player, whatever order they picked in.
    expect(done.answers).toEqual([['b', 'a', 'b']])
    expect(back(done)).toMatchObject({ index: 0, picks: ['a', 'b'] })
  })

  it('finishes early and drops a half-answered question', () => {
    const start = startGame(bank, ['food', 'travel'], THREE, 10, false, steady)
    if (!start) throw new Error('no game')
    const game = finish(pick(skip(start), 'a'))
    expect(isOver(game)).toBe(true)
    expect(game.answers).toEqual([null])
    expect(answeredCount(game)).toBe(0)
    expect(matches(game)).toEqual([])
    expect(playerMatches(game)).toEqual([])
  })

  it('works out who answered alike, with percentages', () => {
    const game: Parameters<typeof matches>[0] = {
      players: [...THREE, 'Max'],
      deck: [],
      index: 0,
      picks: [],
      orders: [],
      answers: [
        ['a', 'a', 'b', 'b'],
        null,
        ['a', 'a', 'b', 'a'],
        ['b', 'a', 'a', 'a'],
        ['a', 'a', 'b', 'b'],
      ],
    }
    expect(answeredCount(game)).toBe(4)
    expect(matches(game)[0]).toEqual({ a: 0, b: 1, same: 3, percent: 75 })
    expect(matches(game).at(-1)).toEqual({ a: 0, b: 2, same: 0, percent: 0 })
    expect(playerMatches(game)[0]).toEqual({
      player: 0,
      closest: { players: [1], percent: 75 },
      furthest: { players: [2], percent: 0 },
    })
    expect(playerMatches(game)[2]?.closest).toEqual({ players: [3], percent: 75 })
    // When everyone agrees, every other player ties.
    const agreed: typeof game = { ...game, players: THREE, answers: [['a', 'a', 'a']] }
    expect(playerMatches(agreed)[0]?.closest).toEqual({ players: [1, 2], percent: 100 })
  })
})
