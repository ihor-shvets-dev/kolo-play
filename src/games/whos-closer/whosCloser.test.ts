import { describe, expect, it } from 'vitest'
import { CATEGORIES, QUESTION_BANK } from './questions/bank'
import { enQuestions } from './questions/en'
import { ukQuestions } from './questions/uk'
import {
  checkSetup,
  correctAnswer,
  defaultSettings,
  endGame,
  isOver,
  judge,
  leaders,
  nextRound,
  playAgain,
  resolveNames,
  setOwnQuestion,
  standings,
  startGame,
  submitAnswer,
  swapQuestion,
  toggleCategory,
  type Game,
  type Settings,
} from './whosCloser'

const first = () => 0
const closest = (overrides: Partial<Settings> = {}): Settings => ({
  ...defaultSettings,
  shuffleOrder: false,
  ...overrides,
})

/** A game in the answer phase with a known correct answer of 100. */
function withAnswer100(game: Game): Game {
  return { ...game, question: { kind: 'own', text: '', answer: 100 } }
}

describe('setup', () => {
  it('fills blank names with defaults', () => {
    const settings = closest({ playerNames: ['Ann', ' ', 'Bo'] })
    expect(resolveNames(settings, (i) => `Player ${i + 1}`)).toEqual(['Ann', 'Player 2', 'Bo'])
  })

  it('uses team names in more/less mode', () => {
    const settings = closest({ mode: 'moreLess', teamNames: ['', 'Owls'] })
    expect(resolveNames(settings, (i) => `Team ${i + 1}`)).toEqual(['Team 1', 'Owls'])
  })

  it('rejects duplicate names, ignoring case', () => {
    expect(checkSetup(closest(), ['Ann', 'ann'])).toBe('duplicateNames')
  })

  it('needs at least one category', () => {
    expect(checkSetup(closest({ categories: [] }), ['Ann', 'Bo'])).toBe('noCategories')
    expect(checkSetup(closest(), ['Ann', 'Bo'])).toBeNull()
  })

  it('keeps own questions apart from bank categories', () => {
    expect(toggleCategory(['nature', 'body'], 'own')).toEqual(['own'])
    expect(toggleCategory(['own'], 'space')).toEqual(['space'])
    expect(toggleCategory(['own'], 'own')).toEqual([])
    expect(toggleCategory(['nature', 'body'], 'body')).toEqual(['nature'])
  })
})

describe('closest mode', () => {
  const start = (overrides: Partial<Settings> = {}) =>
    startGame(closest(overrides), ['Ann', 'Bo', 'Cy'], first)

  it('starts round 1 with a bank question from the chosen categories', () => {
    const game = start({ categories: ['space'] })

    expect(game.round).toBe(1)
    expect(game.phase).toBe('answer')
    expect(game.order).toEqual([0, 1, 2])
    expect(game.question?.kind).toBe('bank')
    const entry = QUESTION_BANK.find(
      (candidate) => game.question?.kind === 'bank' && candidate.id === game.question.id,
    )
    expect(entry?.category).toBe('space')
  })

  it('shuffles the answering order when asked to', () => {
    const game = startGame(closest({ shuffleOrder: true }), ['A', 'B', 'C'], first)
    expect(game.order).toEqual([1, 2, 0])
  })

  it('gives +1 to the closest, +2 for a bullseye and nothing to a pass', () => {
    let game = withAnswer100(start())
    game = submitAnswer(game, 90)
    game = submitAnswer(game, 150)
    game = submitAnswer(game, null)

    expect(game.phase).toBe('reveal')
    expect(game.points).toEqual({ 0: 1, 1: 0 })

    let exact = withAnswer100(start())
    exact = submitAnswer(submitAnswer(submitAnswer(exact, 100), 99), 98)
    expect(exact.points[0]).toBe(2)
  })

  it('takes a point from the furthest answer when the penalty is on', () => {
    let game = withAnswer100(start({ penalty: true }))
    game = submitAnswer(submitAnswer(submitAnswer(game, 90), 120), 500)

    expect(game.points).toEqual({ 0: 1, 1: 0, 2: -1 })
    expect(game.players.map((player) => player.score)).toEqual([1, 0, -1])
  })

  it('rewards every player tied for closest and never penalises a lone answer', () => {
    let tie = withAnswer100(start({ penalty: true }))
    tie = submitAnswer(submitAnswer(submitAnswer(tie, 90), 110), null)
    expect(tie.points).toEqual({ 0: 1, 1: 1 })

    let lone = withAnswer100(start({ penalty: true }))
    lone = submitAnswer(submitAnswer(submitAnswer(lone, 5), null), null)
    expect(lone.points).toEqual({ 0: 1 })
  })

  it('ignores floating-point noise when comparing distances', () => {
    let game: Game = { ...start(), question: { kind: 'own', text: '', answer: 0.3 } }
    game = submitAnswer(submitAnswer(submitAnswer(game, 0.1 + 0.2), 0.3), 1)
    expect(game.points[0]).toBe(2)
    expect(game.points[1]).toBe(2)
  })

  it('lets the first player swap the question but nobody after', () => {
    const game = start()
    const swapped = swapQuestion(game, first)
    expect(swapped.question).not.toEqual(game.question)

    const answered = submitAnswer(game, 1)
    expect(swapQuestion(answered, first)).toBe(answered)
  })

  it('does not repeat questions until the category runs out', () => {
    let game = start({ categories: ['sport'] })
    const sportCount = QUESTION_BANK.filter((entry) => entry.category === 'sport').length
    const seen = new Set<string>()
    for (let round = 0; round < sportCount; round++) {
      if (game.question?.kind === 'bank') seen.add(game.question.id)
      game = nextRound(game, first)
    }
    expect(seen.size).toBe(sportCount)
  })

  it('ends when someone reaches the target', () => {
    let game = withAnswer100(start({ target: 2 }))
    game = submitAnswer(submitAnswer(submitAnswer(game, 100), 1), 1)

    expect(isOver(game)).toBe(true)
    expect(leaders(game)).toEqual([0])
    expect(endGame(game).phase).toBe('end')
  })

  it('starts over with the same players at zero', () => {
    let game = withAnswer100(start())
    game = submitAnswer(submitAnswer(submitAnswer(game, 100), 1), 1)
    const again = playAgain(game, first)

    expect(again.round).toBe(1)
    expect(again.players).toEqual([
      { name: 'Ann', score: 0 },
      { name: 'Bo', score: 0 },
      { name: 'Cy', score: 0 },
    ])
  })
})

describe('own questions', () => {
  it('asks for a question each round before anyone answers', () => {
    let game = startGame(closest({ categories: ['own'] }), ['Ann', 'Bo'], first)
    expect(game.phase).toBe('author')

    game = setOwnQuestion(game, '  How many cups?  ', 7)
    expect(game.phase).toBe('answer')
    expect(game.question).toEqual({ kind: 'own', text: 'How many cups?', answer: 7 })

    game = submitAnswer(submitAnswer(game, 7), 3)
    expect(game.points).toEqual({ 0: 2, 1: 0 })
    expect(nextRound(game).phase).toBe('author')
  })
})

describe('more/less mode', () => {
  const start = () =>
    startGame(closest({ mode: 'moreLess', categories: ['own'] }), ['Owls', 'Foxes'], first)

  it('alternates which team enters the number', () => {
    const game = start()
    expect(game.order).toEqual([0, 1])
    expect(nextRound(game).order).toEqual([1, 0])
  })

  it('needs a number, not a pass, from the first team', () => {
    const game = setOwnQuestion(start(), '', 100)
    expect(submitAnswer(game, null)).toBe(game)
    expect(submitAnswer(game, 80).phase).toBe('judge')
  })

  it('scores the judging team when they call it right', () => {
    const game = submitAnswer(setOwnQuestion(start(), '', 100), 80)
    const judged = judge(game, 'more')

    expect(judged.phase).toBe('reveal')
    expect(judged.points).toEqual({ 0: 0, 1: 1 })
  })

  it('scores the number team when the call is wrong or the number is exact', () => {
    const wrong = judge(submitAnswer(setOwnQuestion(start(), '', 100), 80), 'less')
    expect(wrong.points).toEqual({ 0: 1, 1: 0 })

    const exact = judge(submitAnswer(setOwnQuestion(start(), '', 100), 100), 'more')
    expect(exact.points).toEqual({ 0: 1, 1: 0 })
  })
})

describe('standings', () => {
  it('shares places between tied players', () => {
    const game = {
      ...startGame(closest(), ['A', 'B', 'C', 'D'], first),
      players: [
        { name: 'A', score: 1 },
        { name: 'B', score: 5 },
        { name: 'C', score: 3 },
        { name: 'D', score: 3 },
      ],
    }
    expect(standings(game)).toEqual([
      { player: 1, place: 1 },
      { player: 2, place: 2 },
      { player: 3, place: 2 },
      { player: 0, place: 4 },
    ])
  })
})

describe('question bank', () => {
  it('has questions in every category', () => {
    for (const category of CATEGORIES) {
      expect(QUESTION_BANK.filter((entry) => entry.category === category).length).toBeGreaterThan(
        10,
      )
    }
  })

  it('has text for every question in every language', () => {
    for (const texts of [ukQuestions, enQuestions]) {
      for (const entry of QUESTION_BANK) {
        expect(texts[entry.id].text.length).toBeGreaterThan(0)
      }
    }
  })

  it('looks up the correct answer', () => {
    expect(correctAnswer({ kind: 'bank', id: 'piano-keys' })).toBe(88)
  })
})
