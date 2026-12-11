import { describe, expect, it } from 'vitest'
import { GROUPS } from './categories/bank'
import {
  award,
  categoriesIn,
  checkSetup,
  clampTarget,
  defaultSettings,
  endEarly,
  leaders,
  lettersFor,
  rematch,
  resolveNames,
  resume,
  reveal,
  roundsPlayed,
  skip,
  standings,
  startGame,
  swapCategory,
  swapLetter,
  toggleGroup,
  undo,
  type Alphabet,
  type Game,
} from './whosFirst'

const alphabet: Alphabet = { common: ['A', 'B', 'C'], hard: ['Z'] }
const first = () => 0

function newGame(target = 3): Game {
  return startGame({ ...defaultSettings, target }, ['Ann', 'Bob', 'Cy'], alphabet, first)
}

function open(game: Game): Game {
  return reveal(reveal(game))
}

describe("who's first setup", () => {
  it('fills blank names and rejects duplicates or no categories', () => {
    const names = resolveNames(['Ann', ' '], (number) => `Player ${number}`)
    expect(names).toEqual(['Ann', 'Player 2'])
    expect(checkSetup(defaultSettings, names)).toBeNull()
    expect(checkSetup(defaultSettings, ['Ann', 'ann'])).toBe('duplicateNames')
    expect(checkSetup({ ...defaultSettings, groups: [] }, names)).toBe('noGroups')
  })

  it('adds the hard letters only when asked', () => {
    expect(lettersFor(alphabet, false)).toEqual(['A', 'B', 'C'])
    expect(lettersFor(alphabet, true)).toEqual(['A', 'B', 'C', 'Z'])
  })

  it('toggles category groups and keeps the target in range', () => {
    expect(toggleGroup(['geo', 'food'], 'geo')).toEqual(['food'])
    expect(toggleGroup(['food'], 'geo')).toEqual(['food', 'geo'])
    expect(categoriesIn([...GROUPS]).length).toBeGreaterThan(100)
    expect(clampTarget(0)).toBe(1)
    expect(clampTarget(150)).toBe(99)
  })
})

describe("who's first rounds", () => {
  it('opens the letter, then the category', () => {
    const game = newGame()
    expect(game.phase).toBe(0)
    expect(reveal(game).phase).toBe(1)
    expect(open(game).phase).toBe(2)
    expect(reveal(open(game)).phase).toBe(2)
  })

  it('never shows the same letter twice in a row, even across a reshuffle', () => {
    let game = newGame()
    const letters = [game.letter]
    for (let i = 0; i < 9; i++) {
      game = skip(game, alphabet, first)
      letters.push(game.letter)
    }
    letters.slice(1).forEach((letter, index) => expect(letter).not.toBe(letters[index]))
    expect(game.round).toBe(10)
  })

  it('swaps a card only once it is open', () => {
    const game = newGame()
    expect(swapLetter(game, alphabet)).toBe(game)
    expect(swapLetter(reveal(game), alphabet, first).letter).not.toBe(game.letter)
    expect(swapCategory(reveal(game))).toEqual(reveal(game))
    expect(swapCategory(open(game), first).category).not.toBe(game.category)
  })
})

describe("who's first scoring", () => {
  it('gives a point and deals a new closed round', () => {
    const game = award(open(newGame()), 1, alphabet, first)
    expect(game.players.map((player) => player.score)).toEqual([0, 1, 0])
    expect(game).toMatchObject({ round: 2, phase: 0, over: false })
  })

  it('ignores a point while the cards are still closed', () => {
    const game = newGame()
    expect(award(game, 0, alphabet)).toBe(game)
  })

  it('ends the game when someone reaches the target, and undo takes it back', () => {
    let game = newGame(1)
    const opened = open(game)
    game = award(opened, 2, alphabet)
    expect(game.over).toBe(true)
    expect(leaders(game)).toEqual([2])

    const back = undo(game)
    expect(back).toMatchObject({ over: false, phase: 2, round: 1, letter: opened.letter })
    expect(back.players[2]?.score).toBe(0)
  })

  it('can end early and go back to the table', () => {
    const game = endEarly(newGame())
    expect(game).toMatchObject({ over: true, endedEarly: true })
    expect(roundsPlayed(game)).toBe(0)
    expect(resume(game)).toMatchObject({ over: false, endedEarly: false })
  })

  it('ranks players with shared places and starts a rematch from zero', () => {
    let game = newGame(5)
    for (const player of [0, 1, 1, 2]) game = award(open(game), player, alphabet)
    expect(standings(game)).toEqual([
      { player: 1, place: 1 },
      { player: 0, place: 2 },
      { player: 2, place: 2 },
    ])
    const again = rematch(game, alphabet)
    expect(again.players).toEqual([
      { name: 'Ann', score: 0 },
      { name: 'Bob', score: 0 },
      { name: 'Cy', score: 0 },
    ])
    expect(again.round).toBe(1)
  })
})
