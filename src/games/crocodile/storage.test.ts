import { describe, expect, it } from 'vitest'
import { initialState } from './crocodile'
import { loadCrocodile, saveCrocodile } from './storage'

function memoryStorage(initial: string | null = null) {
  let value = initial
  return {
    getItem: () => value,
    setItem: (_key: string, next: string) => {
      value = next
    },
  }
}

describe('crocodile storage', () => {
  it('round-trips the game but never the open word', () => {
    const storage = memoryStorage()
    const players = [
      { name: 'Ann', score: 2 },
      { name: 'Bo', score: 0 },
      { name: 'Cy', score: 1 },
    ]
    const state = {
      mode: 'players' as const,
      phase: 'play' as const,
      difficulty: 'mix' as const,
      target: 15,
      players,
      actor: 2,
    }
    saveCrocodile({ ...state, current: 'echo', open: true, decks: { hard: ['ghost'] } }, storage)

    expect(loadCrocodile(storage)).toEqual({
      ...state,
      current: null,
      open: false,
      decks: { hard: ['ghost'] },
    })
  })

  it('reads the difficulty from older saves', () => {
    expect(loadCrocodile(memoryStorage('{"level":"hard"}')).difficulty).toBe('hard')
  })

  it('goes back to setup when the saved players do not check out', () => {
    const saved = '{"phase":"play","players":[{"name":"Ann","score":1}],"actor":0}'
    expect(loadCrocodile(memoryStorage(saved))).toEqual(initialState)
  })

  it('falls back to a fresh game on missing or broken data', () => {
    expect(loadCrocodile(memoryStorage())).toEqual(initialState)
    expect(loadCrocodile(memoryStorage('{not json'))).toEqual(initialState)
    expect(
      loadCrocodile(memoryStorage('{"level":"insane","phase":"over","decks":{"easy":[1]}}')),
    ).toEqual(initialState)
  })

  it('keeps working when storage throws', () => {
    const broken = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('blocked')
      },
    }

    expect(loadCrocodile(broken)).toEqual(initialState)
    expect(() => saveCrocodile(initialState, broken)).not.toThrow()
  })
})
