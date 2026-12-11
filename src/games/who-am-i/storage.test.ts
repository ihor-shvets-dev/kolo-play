import { describe, expect, it } from 'vitest'
import { loadWhoAmI, saveWhoAmI, type SavedWhoAmI } from './storage'
import { defaultSettings } from './whoAmI'

function memoryStorage(initial: string | null = null) {
  let value = initial
  return {
    getItem: () => value,
    setItem: (_key: string, next: string) => {
      value = next
    },
  }
}

describe('who am I storage', () => {
  it('round-trips settings, scores and used words', () => {
    const storage = memoryStorage()
    const saved: SavedWhoAmI = {
      settings: { topics: ['food', 'custom'], duration: 90, custom: 'Grandma', name: 'Ira' },
      board: [
        { mode: 'fast', name: 'Ira', duration: 90, guessed: 7 },
        { mode: 'yesNo', name: '', word: 'Cat', guessed: true, ms: 42_000 },
      ],
      used: ['Cat'],
    }
    saveWhoAmI(saved, storage)
    expect(loadWhoAmI(storage)).toEqual(saved)
  })

  it('drops anything that does not fit', () => {
    const storage = memoryStorage(
      JSON.stringify({
        settings: { topics: ['food', 'space'], duration: 45, custom: 3 },
        board: [{ mode: 'fast', guessed: 'many' }, null],
        used: ['Cat', 4],
      }),
    )
    expect(loadWhoAmI(storage)).toEqual({
      settings: { ...defaultSettings, topics: ['food'] },
      board: [],
      used: ['Cat'],
    })
  })

  it('falls back to defaults when nothing is saved or the data is broken', () => {
    expect(loadWhoAmI(memoryStorage()).settings).toEqual(defaultSettings)
    expect(loadWhoAmI(memoryStorage('{oops')).board).toEqual([])
  })
})
