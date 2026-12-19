import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, loadSettings, saveSettings, SETTINGS_KEY } from './settings'

function memoryStorage(initial: string | null = null) {
  let value = initial
  return {
    getItem: (key: string) => (key === SETTINGS_KEY ? value : null),
    setItem: (_key: string, next: string) => {
      value = next
    },
  }
}

describe('settings storage', () => {
  it('starts with sound, vibration and screen-on all enabled', () => {
    expect(loadSettings(memoryStorage())).toEqual(DEFAULT_SETTINGS)
    expect(DEFAULT_SETTINGS).toEqual({ sound: true, vibration: true, keepScreenOn: true })
  })

  it('round-trips a saved choice', () => {
    const storage = memoryStorage()
    saveSettings({ sound: false, vibration: true, keepScreenOn: false }, storage)
    expect(loadSettings(storage)).toEqual({ sound: false, vibration: true, keepScreenOn: false })
  })

  it('keeps valid fields and defaults the rest', () => {
    const raw = JSON.stringify({ sound: false, vibration: 'no', extra: 1 })
    expect(loadSettings(memoryStorage(raw))).toEqual({ ...DEFAULT_SETTINGS, sound: false })
  })

  it('falls back to the defaults on broken data or blocked storage', () => {
    expect(loadSettings(memoryStorage('{oops'))).toEqual(DEFAULT_SETTINGS)
    expect(loadSettings(memoryStorage('[1]'))).toEqual(DEFAULT_SETTINGS)
    const blocked = {
      getItem: () => {
        throw new Error('blocked')
      },
    }
    expect(loadSettings(blocked)).toEqual(DEFAULT_SETTINGS)
  })
})
