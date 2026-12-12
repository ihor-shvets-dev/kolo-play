import { describe, expect, it } from 'vitest'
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
  it('round-trips the theme and decks', () => {
    const storage = memoryStorage()
    const saved = {
      theme: 'food' as const,
      decks: { food: [{ word: 'pie', theme: 'food' as const }] },
    }
    saveGuessTheWord(saved, storage)
    expect(loadGuessTheWord(storage)).toEqual(saved)
  })

  it('drops anything it does not recognise', () => {
    expect(loadGuessTheWord(memoryStorage('{bad'))).toEqual(freshSave)
    const raw = JSON.stringify({ theme: 'secret', decks: { secret: [], food: [{ word: 1 }] } })
    expect(loadGuessTheWord(memoryStorage(raw))).toEqual(freshSave)
  })
})
