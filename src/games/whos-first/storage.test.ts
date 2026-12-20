import { MAX_TARGET } from '../shared/target'
import { describe, expect, it } from 'vitest'
import { freshSave, loadWhosFirst, saveWhosFirst, type Saved } from './storage'
import { award, defaultSettings, reveal, startGame } from './whosFirst'

function memoryStorage(initial: string | null = null) {
  let value = initial
  return {
    getItem: () => value,
    setItem: (_key: string, next: string) => {
      value = next
    },
  }
}

const alphabet = { common: ['A', 'B'], hard: [] }

describe("who's first storage", () => {
  it('round-trips settings and a game in progress', () => {
    const storage = memoryStorage()
    const settings = { ...defaultSettings, target: 7 }
    const game = award(reveal(reveal(startGame(settings, ['Ann', 'Bob'], alphabet))), 0, alphabet)
    const saved: Saved = { settings, step: 'settings', game }
    saveWhosFirst(saved, storage)

    expect(loadWhosFirst(storage)).toEqual(saved)
  })

  it('falls back to a fresh setup on missing or broken data', () => {
    expect(loadWhosFirst(memoryStorage())).toEqual(freshSave)
    expect(loadWhosFirst(memoryStorage('nope'))).toEqual(freshSave)
  })

  it('repairs bad settings and drops a bad game', () => {
    const raw = JSON.stringify({
      settings: { target: 500, groups: ['geo', 'space'], hardLetters: true },
      step: 'game',
      game: { players: [{ name: 'Ann', score: -1 }] },
    })
    expect(loadWhosFirst(memoryStorage(raw))).toEqual({
      ...freshSave,
      settings: { ...defaultSettings, target: MAX_TARGET, hardLetters: true },
    })
  })
})
