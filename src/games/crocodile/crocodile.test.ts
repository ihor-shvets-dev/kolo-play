import { describe, expect, it } from 'vitest'
import {
  chooseLevel,
  initialState,
  LEVELS,
  markGuessed,
  reset,
  reveal,
  skip,
  type WordList,
} from './crocodile'
import { enWords } from './words/en'
import { ukWords } from './words/uk'

const words: WordList = {
  easy: ['cat', 'dog', 'fish'],
  medium: ['pilot'],
  hard: ['echo'],
}
const first = () => 0

describe('crocodile rules', () => {
  it('starts face down at the easy level with no score', () => {
    expect(initialState).toMatchObject({ level: 'easy', score: 0, current: null })
  })

  it('reveals a word from the current level', () => {
    const state = reveal(initialState, words, first)

    expect(words.easy).toContain(state.current)
    expect(state.decks.easy).toHaveLength(2)
  })

  it('keeps the same word when the open card is tapped again', () => {
    const open = reveal(initialState, words, first)
    expect(reveal(open, words, first)).toBe(open)
  })

  it('does not repeat a word until the deck runs out', () => {
    let state = reveal(initialState, words, first)
    const seen = [state.current]
    state = skip(state, words, first)
    seen.push(state.current)
    state = skip(state, words, first)
    seen.push(state.current)

    expect(new Set(seen).size).toBe(3)
    expect(state.decks.easy).toEqual([])

    state = skip(state, words, first)
    expect(words.easy).toContain(state.current)
    expect(state.decks.easy).toHaveLength(2)
  })

  it('scores a guessed word and turns the card face down', () => {
    const state = markGuessed(reveal(initialState, words, first))

    expect(state.score).toBe(1)
    expect(state.current).toBeNull()
  })

  it('does not score while the card is face down', () => {
    expect(markGuessed(initialState)).toBe(initialState)
  })

  it('draws from the new level when the level changes on an open card', () => {
    const state = chooseLevel(reveal(initialState, words, first), 'hard', words, first)

    expect(state.level).toBe('hard')
    expect(state.current).toBe('echo')
  })

  it('keeps the card face down when the level changes on a closed card', () => {
    const state = chooseLevel(initialState, 'medium', words, first)

    expect(state.level).toBe('medium')
    expect(state.current).toBeNull()
  })

  it('ignores leftover words from another language', () => {
    const fromOtherLanguage = { ...initialState, decks: { easy: ['кіт'] } }
    const state = reveal(fromOtherLanguage, words, first)

    expect(words.easy).toContain(state.current)
  })

  it('resets score and decks but keeps the level', () => {
    const played = markGuessed(reveal({ ...initialState, level: 'hard' }, words, first))

    expect(reset(played)).toEqual({ ...initialState, level: 'hard' })
  })
})

describe.each([
  ['uk', ukWords],
  ['en', enWords],
])('%s word list', (_language, list) => {
  it.each(LEVELS)('has plenty of unique words at the %s level', (level) => {
    const levelWords = list[level]

    expect(levelWords.length).toBeGreaterThanOrEqual(150)
    expect(new Set(levelWords).size).toBe(levelWords.length)
    expect(levelWords.every((word) => word.trim() === word && word.length > 0)).toBe(true)
  })
})
