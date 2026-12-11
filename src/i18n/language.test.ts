import { describe, expect, it } from 'vitest'
import { detectLanguage, saveLanguage } from './language'

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  }
}

describe('detectLanguage', () => {
  it('prefers the saved choice over the browser language', () => {
    const storage = memoryStorage({ 'kolo-play.language': 'en' })
    expect(detectLanguage(storage, ['uk-UA'])).toBe('en')
  })

  it('uses the first supported browser language', () => {
    expect(detectLanguage(memoryStorage(), ['de-DE', 'en-US', 'uk'])).toBe('en')
  })

  it('falls back to Ukrainian', () => {
    expect(detectLanguage(memoryStorage(), ['de-DE', 'pl'])).toBe('uk')
  })

  it('ignores an unsupported saved value', () => {
    const storage = memoryStorage({ 'kolo-play.language': 'fr' })
    expect(detectLanguage(storage, ['en'])).toBe('en')
  })

  it('works when storage is unavailable', () => {
    const throwing = {
      getItem: () => {
        throw new Error('blocked')
      },
    }
    expect(detectLanguage(throwing, [])).toBe('uk')
  })
})

describe('saveLanguage', () => {
  it('round-trips through detectLanguage', () => {
    const storage = memoryStorage()
    saveLanguage('en', storage)
    expect(detectLanguage(storage, ['uk'])).toBe('en')
  })
})
