import { describe, expect, it } from 'vitest'
import {
  changePlayers,
  endGame,
  initialState,
  LEVELS,
  markGuessed,
  playAgain,
  flip,
  setDifficulty,
  setMode,
  skip,
  startGame,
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
  it('starts on player setup, face down, with easy words and no teams', () => {
    expect(initialState).toMatchObject({
      mode: 'players',
      phase: 'setup',
      difficulty: 'easy',
      current: null,
    })
  })

  it('starts a game with everyone on zero and the first player acting', () => {
    const state = startGame(initialState, ['Ann', 'Bo', 'Cy'])

    expect(state.phase).toBe('play')
    expect(state.actor).toBe(0)
    expect(state.players).toEqual([
      { name: 'Ann', score: 0 },
      { name: 'Bo', score: 0 },
      { name: 'Cy', score: 0 },
    ])
  })

  it('reveals a word from the current level', () => {
    const state = flip(initialState, words, first)

    expect(words.easy).toContain(state.current)
    expect(state.decks.easy).toHaveLength(2)
  })

  it('hides and shows the same word when the card is tapped again', () => {
    const open = flip(initialState, words, first)
    const hidden = flip(open, words, first)
    expect(hidden).toEqual({ ...open, open: false })
    expect(flip(hidden, words, first)).toEqual(open)
  })

  it('opens the card again on a new word', () => {
    const hidden = flip(flip(initialState, words, first), words, first)
    const next = skip(hidden, words, first)
    expect(next.open).toBe(true)
    expect(next.current).not.toBe(hidden.current)
  })

  it('does not repeat a word until the deck runs out', () => {
    let state = flip(initialState, words, first)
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

  it('gives the guesser a point and makes them act next', () => {
    const playing = startGame(initialState, ['Ann', 'Bo', 'Cy'])
    const state = markGuessed(flip(playing, words, first), 2)

    expect(state.players.map((player) => player.score)).toEqual([0, 0, 1])
    expect(state.actor).toBe(2)
    expect(state.current).toBeNull()
  })

  it('does not score a closed card, the actor, or an unknown player', () => {
    const playing = startGame(initialState, ['Ann', 'Bo', 'Cy'])
    const open = flip(playing, words, first)

    expect(markGuessed(playing, 1)).toBe(playing)
    expect(markGuessed(open, 0)).toBe(open)
    expect(markGuessed(open, 7)).toBe(open)
  })

  it('ends, replays from zero, or goes back to the player list', () => {
    const playing = startGame(initialState, ['Ann', 'Bo', 'Cy'])
    const over = endGame(markGuessed(flip(playing, words, first), 1))

    expect(over).toMatchObject({ phase: 'over', current: null })
    expect(playAgain(over)).toMatchObject({ phase: 'play', actor: 0 })
    expect(playAgain(over).players.every((player) => player.score === 0)).toBe(true)
    expect(changePlayers(over).phase).toBe('setup')
  })

  it('draws from the chosen difficulty', () => {
    const state = flip(setDifficulty(initialState, 'hard'), words, first)
    expect(state.current).toBe('echo')
  })

  it('mixes every level in one deck', () => {
    let state = setDifficulty(initialState, 'mix')
    const seen = new Set<string | null>()
    for (let draw = 0; draw < 5; draw++) {
      state = skip(state, words, first)
      seen.add(state.current)
    }
    expect([...seen].sort()).toEqual(['cat', 'dog', 'echo', 'fish', 'pilot'])
  })

  it('switches between players and teams', () => {
    expect(setMode(initialState, 'teams').mode).toBe('teams')
  })

  it('ignores leftover words from another language', () => {
    const fromOtherLanguage = { ...initialState, decks: { easy: ['кіт'] } }
    const state = flip(fromOtherLanguage, words, first)

    expect(words.easy).toContain(state.current)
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
