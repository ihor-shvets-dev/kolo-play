import { describe, expect, it } from 'vitest'
import { defaultSettings } from './spy'
import { loadSpySettings, saveSpySettings } from './storage'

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
    const settings = { players: 9, spies: 3, categories: ['work' as const, 'travel' as const] }
    saveSpySettings(settings, storage)
    expect(loadSpySettings(storage)).toEqual(settings)
  })

  it('repairs out-of-range or broken data', () => {
    expect(loadSpySettings(memoryStorage('nope'))).toEqual(defaultSettings)
    expect(loadSpySettings(memoryStorage('{"players":4,"spies":3,"categories":["moon"]}'))).toEqual(
      { players: 4, spies: 1, categories: ['classic'] },
    )
  })
})
