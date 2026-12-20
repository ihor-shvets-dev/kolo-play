import { describe, expect, it } from 'vitest'
import {
  answer,
  applyRound,
  defaultSettings,
  endRound,
  explainer,
  freeColor,
  leaders,
  pickTeamName,
  playAgain,
  ranking,
  roundPoints,
  setSharedTeam,
  startGame,
  startRound,
  timeUp,
  toggleWord,
  type Game,
  type Round,
  type Settings,
  type WordList,
} from './alias'

const words: WordList = {
  easy: ['cat', 'dog', 'sun', 'tree', 'ball', 'fish', 'milk'],
  medium: ['map', 'robot', 'castle', 'ghost', 'pirate', 'tent'],
  hard: ['irony', 'karma'],
}
const first = () => 0
const easy: Settings = { ...defaultSettings, difficulty: 'easy' }
const defaultName = (number: number) => `Team ${number}`

function newGame(settings = easy): Game {
  return startGame(
    [
      { name: 'Owls', color: 0 },
      { name: ' ', color: 1 },
    ],
    settings,
    defaultName,
  )
}

function review(entries: [string, boolean][], last = false): Round {
  return {
    stage: 'review',
    current: null,
    shared: null,
    words: entries.map(([word, guessed], index) => ({
      word,
      guessed,
      ...(last && index === entries.length - 1 ? { last: true } : {}),
    })),
  }
}

describe('alias setup', () => {
  it('fills blank team names and starts at zero', () => {
    const game = newGame()
    expect(game.teams.map((team) => team.name)).toEqual(['Owls', 'Team 2'])
    expect(game.teams.every((team) => team.score === 0)).toBe(true)
    expect(game).toMatchObject({ turn: 0, round: 1, over: false, tiedAt: null })
  })

  it('rotates who explains inside a team, one player per circle', () => {
    const teams = [
      { name: 'Owls', color: 0, members: ['Ann', 'Bo'] },
      { name: 'Foxes', color: 1, members: ['Cy'] },
    ]
    const game = startGame(teams, defaultSettings, (n) => `Team ${n}`)
    expect(explainer(game)).toBe('Ann')
    expect(explainer({ ...game, round: 2 })).toBe('Bo')
    expect(explainer({ ...game, round: 3 })).toBe('Ann')
    expect(explainer({ ...game, turn: 1, round: 2 })).toBe('Cy')
    expect(explainer(newGame())).toBeNull()
  })

  it('suggests a team name nobody has yet, or a numbered one', () => {
    const names = ['Owls', 'Foxes']
    expect(pickTeamName([{ name: 'Owls' }], names, defaultName, first)).toBe('Foxes')
    expect(pickTeamName([{ name: 'Owls' }, { name: 'Foxes' }], names, defaultName)).toBe('Team 3')
  })

  it('gives a new team the first free colour', () => {
    expect(freeColor([{ color: 0 }, { color: 2 }])).toBe(1)
  })
})

describe('alias round', () => {
  it('remembers drawn words across rounds', () => {
    let [game, round] = startRound(newGame(), words, first)
    ;[game, round] = answer(game, round, true, words, first)
    expect(game.used).toEqual(['cat', 'dog'])
    expect(round.current).toBe('dog')
  })

  it('draws a fresh word after every answer and never repeats one in a round', () => {
    let [game, round] = startRound(newGame(), words, first)
    const seen = [round.current]
    for (let i = 0; i < 5; i++) {
      ;[game, round] = answer(game, round, i % 2 === 0, words, first)
      seen.push(round.current)
    }
    expect(new Set(seen).size).toBe(seen.length)
    expect(round.words.map((entry) => entry.guessed)).toEqual([true, false, true, false, true])
    expect(game.used.length).toBeLessThanOrEqual(seen.length)
  })

  it('reuses the pool once fewer than five fresh words are left', () => {
    const game = { ...newGame(defaultSettings), used: ['map', 'robot', 'castle', 'ghost'] }
    const [next, round] = startRound(game, words, first)
    expect(round.current).toBe('map')
    expect(next.used).toEqual(['map'])
  })

  it('mixes every level in mix difficulty', () => {
    const game = { ...newGame({ ...defaultSettings, difficulty: 'mix' }) }
    const [, round] = startRound(game, words, () => 0.99)
    expect(round.current).toBe('karma')
  })

  it('keeps the last word on screen when time runs out, without the penalty', () => {
    const settings = { ...easy, lastWordForAll: false }
    let [game, round] = startRound(newGame(settings), words, first)
    round = timeUp(round)
    expect(round.stage).toBe('lastWord')
    ;[game, round] = answer(game, round, false, words)
    expect(round.stage).toBe('review')
    expect(round.words).toEqual([{ word: 'cat', guessed: false, last: true }])
    expect(roundPoints(round, true)).toBe(0)
  })

  it('lets any team claim the last word when that rule is on', () => {
    let [game, round] = startRound(newGame(), words, first)
    round = timeUp(round)
    ;[game, round] = answer(game, round, true, words)
    expect(round.shared).toEqual({ word: 'cat', team: 0 })
    round = setSharedTeam(round, 1)

    const next = applyRound(game, round)
    expect(next.teams.map((team) => team.score)).toEqual([0, 1])
  })

  it('does not count the word on screen when the round is ended early', () => {
    const [, round] = startRound(newGame(), words, first)
    expect(endRound(round)).toMatchObject({ stage: 'review', current: null, words: [] })
  })
})

describe('alias scoring', () => {
  it('scores guesses and charges skips only with the penalty on', () => {
    const round = review([
      ['cat', true],
      ['dog', false],
      ['sun', true],
    ])
    expect(roundPoints(round, true)).toBe(1)
    expect(roundPoints(round, false)).toBe(2)
    expect(roundPoints(toggleWord(round, 1), true)).toBe(3)
  })

  it('passes the turn and counts circles', () => {
    let game = applyRound(newGame(), review([['cat', true]]))
    expect(game).toMatchObject({ turn: 1, round: 1 })
    game = applyRound(game, review([]))
    expect(game).toMatchObject({ turn: 0, round: 2, over: false })
  })

  it('ends after a full circle when one team alone reaches the target', () => {
    const game = { ...newGame({ ...defaultSettings, target: 20 }), turn: 1 }
    game.teams = [
      { name: 'A', color: 0, score: 20 },
      { name: 'B', color: 1, score: 18 },
    ]
    expect(applyRound(game, review([['cat', true]])).over).toBe(true)
  })

  it('plays another circle on a tie at the target', () => {
    const game = { ...newGame({ ...defaultSettings, target: 20 }), turn: 1 }
    game.teams = [
      { name: 'A', color: 0, score: 21 },
      { name: 'B', color: 1, score: 20 },
    ]
    const next = applyRound(game, review([['cat', true]]))
    expect(next).toMatchObject({ over: false, tiedAt: 21, round: 2 })
    expect(leaders(next)).toEqual([0, 1])
  })

  it('ranks teams and resets scores for a rematch', () => {
    const game = newGame()
    game.teams = [
      { name: 'A', color: 0, score: 3 },
      { name: 'B', color: 1, score: 7 },
    ]
    expect(ranking(game)).toEqual([1, 0])
    expect(playAgain({ ...game, over: true, round: 4 })).toMatchObject({
      over: false,
      round: 1,
      teams: [{ score: 0 }, { score: 0 }],
    })
  })
})
