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
        topics: ['food', 'custom'],
        custom: 'Grandma',
        target: 5,
        shuffleOrder: false,
      },
      match: {
        target: 5,
        players: ['Ira', 'Petro'],
        shuffleOrder: true,
        order: [1, 0],
        turns: [{ player: 1, word: 'Cat', guessed: true, ms: 42_000 }],
      },
      used: ['Cat'],
    }
    saveWhoAmI(saved, storage)
    expect(loadWhoAmI(storage)).toEqual(saved)
  })

  it('drops anything that does not fit', () => {
    const storage = memoryStorage(
      JSON.stringify({
        settings: { topics: ['food', 'space'], custom: 3, target: 'lots' },
        match: { target: 10, players: ['Ira', 'Petro'], turns: [{ guessed: -1 }] },
        used: ['Cat', 4],
      }),
    )
    expect(loadWhoAmI(storage)).toEqual({
      settings: { ...defaultSettings, topics: ['food'] },
      match: null,
      used: ['Cat'],
    })
  })

  it('drops a game whose order or turns name a player who is not there', () => {
    const match = {
      target: 5,
      players: ['Ira', 'Petro'],
      shuffleOrder: true,
      order: [0, 1],
      turns: [{ player: 0, word: 'Cat', guessed: true, ms: 1000 }],
    }
    const load = (value: object) =>
      loadWhoAmI(memoryStorage(JSON.stringify({ match: value }))).match
    expect(load(match)).toEqual(match)
    expect(load({ ...match, order: [0, 0] })).toBeNull()
    expect(load({ ...match, turns: [{ ...match.turns[0], player: 2 }] })).toBeNull()
    expect(load({ ...match, turns: [{ player: 0, guessed: 1, ms: 1000 }] })).toBeNull()
  })

  it('makes way for a new game once one is over', () => {
    const match = {
      target: 1,
      players: ['Ira', 'Petro'],
      shuffleOrder: false,
      order: [0, 1],
      turns: [
        { player: 0, word: 'Cat', guessed: true, ms: 1000 },
        { player: 1, word: 'Dog', guessed: false, ms: 1000 },
      ],
    }
    expect(loadWhoAmI(memoryStorage(JSON.stringify({ match }))).match).toBeNull()
  })

  it('falls back to defaults when nothing is saved or the data is broken', () => {
    expect(loadWhoAmI(memoryStorage()).settings).toEqual(defaultSettings)
    expect(loadWhoAmI(memoryStorage('{oops')).match).toBeNull()
  })
})
