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
  it('round-trips level, score and decks but never the open word', () => {
    const storage = memoryStorage()
    saveCrocodile({ level: 'hard', score: 4, current: 'echo', decks: { hard: ['ghost'] } }, storage)

    expect(loadCrocodile(storage)).toEqual({
      level: 'hard',
      score: 4,
      current: null,
      decks: { hard: ['ghost'] },
    })
  })

  it('falls back to a fresh game on missing or broken data', () => {
    expect(loadCrocodile(memoryStorage())).toEqual(initialState)
    expect(loadCrocodile(memoryStorage('{not json'))).toEqual(initialState)
    expect(
      loadCrocodile(memoryStorage('{"level":"insane","score":-1,"decks":{"easy":[1]}}')),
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
