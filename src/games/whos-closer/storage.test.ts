import { MAX_TARGET } from '../shared/target'
import { describe, expect, it } from 'vitest'
import { freshSave, loadWhosCloser, saveWhosCloser } from './storage'
import { defaultSettings, startGame, submitAnswer } from './whosCloser'

function memoryStorage(initial: string | null = null) {
  let value = initial
  return {
    getItem: () => value,
    setItem: (_key: string, next: string) => {
      value = next
    },
  }
}

describe('whos-closer storage', () => {
  it('restores settings and a game in progress', () => {
    const storage = memoryStorage()
    const settings = { ...defaultSettings, target: 5 }
    const game = submitAnswer(
      startGame(settings, ['Ann', 'Bo'], () => 0),
      42,
    )
    saveWhosCloser({ settings, step: 'settings', game }, storage)

    expect(loadWhosCloser(storage)).toEqual({ settings, step: 'settings', game })
  })

  it('starts fresh on missing or broken data', () => {
    expect(loadWhosCloser(memoryStorage())).toEqual(freshSave)
    expect(loadWhosCloser(memoryStorage('{oops'))).toEqual(freshSave)
  })

  it('keeps valid settings but drops a corrupted game', () => {
    const storage = memoryStorage(
      JSON.stringify({
        settings: { ...defaultSettings, target: 999, mode: 'moreLess' },
        step: 'nowhere',
        game: { phase: 'answer', question: { kind: 'bank', id: 'not-a-question' } },
      }),
    )
    const saved = loadWhosCloser(storage)

    expect(saved.settings.target).toBe(MAX_TARGET)
    expect(saved.settings.mode).toBe('moreLess')
    expect(saved.step).toBe('home')
    expect(saved.game).toBeNull()
  })
})
