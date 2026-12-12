import { describe, expect, it } from 'vitest'
import {
  checkOwnWord,
  drawFromThemes,
  drawWord,
  guess,
  guessWhole,
  hiddenLetters,
  letterCount,
  normalize,
  startRound,
  type Alphabet,
  type WordBank,
} from './guessTheWord'

const alphabet: Alphabet = { letters: [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], rows: [] }
const bank: WordBank = {
  animals: ['cat', 'dog'],
  food: ['pie'],
  home: ['bed'],
  nature: ['sun'],
  transport: ['bus'],
  jobs: ['chef'],
  sport: ['golf'],
  school: ['desk'],
  clothes: ['hat'],
  space: ['moon'],
}

describe('guess the word', () => {
  it('normalizes case, apostrophes, spaces and hyphens', () => {
    expect(normalize("  m'ята  ice - cream  ")).toBe('MʼЯТА ICE-CREAM')
  })

  it('opens every copy of a right letter and counts wrong ones once', () => {
    let round = startRound('banana', 'food')
    round = guess(round, 'a', alphabet)
    round = guess(round, 'z', alphabet)
    round = guess(round, 'z', alphabet)
    expect(round.guessed).toEqual(['A'])
    expect(round.wrong).toEqual(['Z'])
    expect(hiddenLetters(round, alphabet)).toEqual(['B', 'N'])
  })

  it('is solved when every letter is open, ignoring spaces and hyphens', () => {
    let round = startRound('ox-bo', 'own')
    expect(letterCount(round, alphabet)).toBe(4)
    for (const letter of 'OXB') round = guess(round, letter, alphabet)
    expect(round.over).toBe(true)
    expect(guess(round, 'Q', alphabet)).toBe(round)
  })

  it('opens the whole word when someone names it', () => {
    const round = guessWhole(guess(startRound('cat', 'animals'), 'C', alphabet))
    expect(round).toMatchObject({ over: true, whole: true, guessed: ['C'] })
  })

  it('draws from one theme or all of them without repeats until a deck runs out', () => {
    let decks = {}
    const words: string[] = []
    for (let i = 0; i < 2; i++) {
      const drawn = drawWord(decks, 'animals', bank, () => 0)
      decks = drawn.decks
      words.push(drawn.round.word)
    }
    expect(words.sort()).toEqual(['CAT', 'DOG'])

    const any = drawWord({}, null, bank, () => 0.99)
    expect(any.round.theme).not.toBe('own')
    expect(any.decks.all).toHaveLength(Object.values(bank).flat().length - 1)
  })

  it('draws only from the chosen themes', () => {
    for (const roll of [0, 0.5, 0.99]) {
      const drawn = drawFromThemes({}, ['food'], bank, () => roll)
      expect(drawn.round.theme).toBe('food')
    }
    expect(drawFromThemes({}, [], bank, () => 0).decks.all).toBeDefined()
  })

  it('checks words players type in', () => {
    expect(checkOwnWord('a', alphabet)).toBe('tooShort')
    expect(checkOwnWord('r2d2', alphabet)).toBe('badCharacters')
    expect(checkOwnWord("rock 'n' roll", alphabet)).toBeNull()
  })
})
