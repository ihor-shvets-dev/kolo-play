import { describe, expect, it } from 'vitest'
import { loadGame, loadSettings, saveGame, saveSettings } from './storage'
import { CATEGORIES, finish, pick, startGame, type QuestionBank } from './wouldYouRather'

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

  it('picks up a game in progress, but not a finished or broken one', () => {
    const storage = memoryStorage()
    const bank = Object.fromEntries(CATEGORIES.map((category) => [category, [['x', 'y']]]))
    const started = startGame(bank as unknown as QuestionBank, CATEGORIES, ['Ann', 'Bo'], 10)
    if (!started) throw new Error('Expected a game')
    const game = pick(pick(pick(started, 'a'), 'b'), 'a')
    saveGame(game, storage)
    expect(loadGame(storage)).toEqual(game)

    saveGame(finish(game), storage)
    expect(loadGame(storage)).toBeNull()
    expect(loadGame(memoryStorage(JSON.stringify({ ...game, index: 5 })))).toBeNull()
    expect(loadGame(memoryStorage('{oops'))).toBeNull()
  })
})
