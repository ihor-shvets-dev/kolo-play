import { describe, expect, it } from 'vitest'
import { loadSettings, saveSettings } from './storage'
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
  it('round-trips the chosen categories and question count', () => {
    const storage = memoryStorage()
    const settings = { categories: ['weird', 'time'], rounds: 30, shuffleOrder: true } as const
    saveSettings({ ...settings, categories: [...settings.categories] }, storage)
    expect(loadSettings(storage)).toEqual(settings)
  })

  it('reads settings saved before the question count and shuffle existed', () => {
    expect(loadSettings(memoryStorage('{"categories":["food"]}'))).toEqual({
      categories: ['food'],
      rounds: 10,
      shuffleOrder: false,
    })
    expect(loadSettings(memoryStorage('{"categories":["food"],"rounds":7}')).rounds).toBe(10)
  })

  it('drops unknown categories and falls back to all of them', () => {
    const categories = (raw: string | null) => loadSettings(memoryStorage(raw)).categories
    expect(categories('{"categories":["food","sport"]}')).toEqual(['food'])
    expect(categories('{"categories":["sport"]}')).toEqual([...CATEGORIES])
    expect(categories('{oops')).toEqual([...CATEGORIES])
    expect(categories(null)).toEqual([...CATEGORIES])
  })
})
