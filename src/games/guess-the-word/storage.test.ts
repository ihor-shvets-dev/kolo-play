import { describe, expect, it } from 'vitest'
import { guess, startRound } from './guessTheWord'
import { freshSave, loadGuessTheWord, saveGuessTheWord } from './storage'

function memoryStorage(initial: string | null = null) {
  let value = initial
  return {
    getItem: () => value,
    setItem: (_key: string, next: string) => {
      value = next
    },
  }
}

describe('guess the word storage', () => {
  it('round-trips the themes, target, decks, scores and the word on the table', () => {
    const storage = memoryStorage()
    const saved = {
      themes: ['food' as const],
      target: 7,
      decks: { food: [{ word: 'pie', theme: 'food' as const }] },
      players: [
        { name: 'Ann', score: 2 },
        { name: 'Bo', score: 1 },
      ],
      over: false,
      round: guess(startRound('pie', 'food'), 'P', { letters: ['P'], rows: ['P'] }),
    }
    saveGuessTheWord(saved, storage)
    expect(loadGuessTheWord(storage)).toEqual(saved)
  })

  it('drops anything it does not recognise', () => {
    expect(loadGuessTheWord(memoryStorage('{bad'))).toEqual(freshSave)
    const raw = JSON.stringify({
      themes: 'secret',
      decks: { secret: [], food: [{ word: 1 }] },
      players: [{ name: 'Solo', score: 1 }],
      over: true,
    })
    expect(loadGuessTheWord(memoryStorage(raw))).toEqual(freshSave)
  })
})
