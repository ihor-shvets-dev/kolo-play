import { describe, expect, it } from 'vitest'
import { loadCategories, saveCategories } from './storage'
import { CATEGORIES } from './wouldYouRather'

function memoryStorage(initial: string | null = null) {
  let value = initial
  return {
    getItem: () => value,
    setItem: (_key: string, next: string) => {
      value = next
    },
  }
}

describe('would you rather storage', () => {
  it('round-trips the chosen categories', () => {
    const storage = memoryStorage()
    saveCategories(['weird', 'time'], storage)
    expect(loadCategories(storage)).toEqual(['weird', 'time'])
  })

  it('drops unknown categories and falls back to all of them', () => {
    expect(loadCategories(memoryStorage('{"categories":["food","sport"]}'))).toEqual(['food'])
    expect(loadCategories(memoryStorage('{"categories":["sport"]}'))).toEqual([...CATEGORIES])
    expect(loadCategories(memoryStorage('{oops'))).toEqual([...CATEGORIES])
    expect(loadCategories(memoryStorage())).toEqual([...CATEGORIES])
  })
})
