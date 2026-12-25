import { describe, expect, it } from 'vitest'
import { defaultSettings, startRound } from './spy'
import { loadSpyRound, loadSpySettings, saveSpyRound, saveSpySettings } from './storage'

function memoryStorage(initial: string | null = null) {
  let value = initial
  return {
    getItem: () => value,
    setItem: (_key: string, next: string) => {
      value = next
    },
  }
}

describe('spy storage', () => {
  it('round-trips settings', () => {
    const storage = memoryStorage()
    const settings = {
      mode: 'hidden' as const,
      players: 9,
      spies: 3,
      categories: ['work' as const, 'travel' as const],
    }
    saveSpySettings(settings, storage)
    expect(loadSpySettings(storage)).toEqual(settings)
  })

  it('repairs out-of-range or broken data', () => {
    expect(loadSpySettings(memoryStorage('nope'))).toEqual(defaultSettings)
    expect(loadSpySettings(memoryStorage('{"players":4,"spies":3,"categories":["moon"]}'))).toEqual(
      { mode: 'classic', players: 4, spies: 1, categories: ['classic'] },
    )
  })

  it('picks up a round until it is revealed', () => {
    const storage = memoryStorage()
    const dealt = { location: 'beach' as const, spies: [1], players: 3, starter: 2 }
    const round = { ...startRound(dealt, ['Ann', 'Bo', 'Cy']), seen: 1 }
    saveSpyRound(round, storage)
    expect(loadSpyRound(storage)).toEqual(round)

    saveSpyRound({ ...round, seen: 3, revealed: true }, storage)
    expect(loadSpyRound(storage)).toBeNull()
  })

  it('keeps the wrong location of a hidden spy, unless it is broken', () => {
    const storage = memoryStorage()
    const dealt = { location: 'beach', decoy: 'park', spies: [1], players: 3, starter: 2 } as const
    const round = startRound({ ...dealt, spies: [1] }, ['Ann', 'Bo', 'Cy'])
    saveSpyRound(round, storage)
    expect(loadSpyRound(storage)).toEqual(round)

    const broken = { ...round, deal: { ...dealt, decoy: 'moon' } }
    expect(loadSpyRound(memoryStorage(JSON.stringify(broken)))).toBeNull()
  })

  it('drops a broken round', () => {
    expect(loadSpyRound(memoryStorage('{oops'))).toBeNull()
    const deal = { location: 'moon', spies: [9], players: 3, starter: 0 }
    const raw = JSON.stringify({ deal, names: ['A', 'B', 'C'], seen: 0, revealed: false })
    expect(loadSpyRound(memoryStorage(raw))).toBeNull()
  })
})
