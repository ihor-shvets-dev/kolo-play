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
  it('round-trips settings, the game in progress and used words', () => {
    const storage = memoryStorage()
    const saved: SavedWhoAmI = {
      settings: {
        mode: 'yesNo',
        topics: ['food', 'custom'],
        duration: 90,
        custom: 'Grandma',
        targets: { fast: 20, yesNo: 5 },
      },
      match: {
        mode: 'yesNo',
        target: 5,
        players: ['Ira', 'Petro'],
        turns: [{ guessed: 1, ms: 42_000 }],
      },
      used: ['Cat'],
    }
    saveWhoAmI(saved, storage)
    expect(loadWhoAmI(storage)).toEqual(saved)
  })

  it('drops anything that does not fit', () => {
    const storage = memoryStorage(
      JSON.stringify({
        settings: { topics: ['food', 'space'], duration: 45, custom: 3, targets: { fast: 11 } },
        match: { mode: 'fast', target: 10, players: ['Ira', 'Petro'], turns: [{ guessed: -1 }] },
        used: ['Cat', 4],
      }),
    )
    expect(loadWhoAmI(storage)).toEqual({
      settings: { ...defaultSettings, topics: ['food'] },
      match: null,
      used: ['Cat'],
    })
  })

  it('falls back to defaults when nothing is saved or the data is broken', () => {
    expect(loadWhoAmI(memoryStorage()).settings).toEqual(defaultSettings)
    expect(loadWhoAmI(memoryStorage('{oops')).match).toBeNull()
  })
})
