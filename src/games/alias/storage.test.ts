import { describe, expect, it } from 'vitest'
import { defaultSettings, endGame, startGame } from './alias'
import { freshSave, loadAlias, saveAlias, type Saved } from './storage'

const teams = [
  { name: 'Owls', color: 0 },
  { name: 'Foxes', color: 1 },
]

function memoryStorage(initial: string | null = null) {
  let value = initial
  return {
    getItem: () => value,
    setItem: (_key: string, next: string) => {
      value = next
    },
  }
}

describe('alias storage', () => {
  it('round-trips the setup and a game between rounds', () => {
    const storage = memoryStorage()
    const game = startGame(teams, { ...defaultSettings, target: 30 }, String)
    game.teams[1] = { name: 'Foxes', color: 1, score: -2 }
    const saved: Saved = { teams, settings: game.settings, step: 'settings', game, used: ['cat'] }
    saveAlias(saved, storage)

    expect(loadAlias([], storage)).toEqual(saved)
  })

  it('falls back to a fresh setup on missing or broken data', () => {
    expect(loadAlias(teams, memoryStorage())).toEqual(freshSave(teams))
    expect(loadAlias(teams, memoryStorage('{oops'))).toEqual(freshSave(teams))
  })

  it('drops invalid parts and keeps the rest', () => {
    const raw = JSON.stringify({
      teams: [{ name: 'Solo', color: 0 }],
      settings: { duration: 61, target: 30, difficulty: 'insane', sound: false },
      step: 'play',
      game: { teams, turn: 5 },
      used: 'cat',
    })
    expect(loadAlias(teams, memoryStorage(raw))).toEqual({
      ...freshSave(teams),
      settings: { ...defaultSettings, target: 30 },
    })
  })

  it('makes way for a new game once one is over', () => {
    const storage = memoryStorage()
    const game = { ...endGame(startGame(teams, defaultSettings, String)), used: ['cat'] }
    saveAlias({ teams, settings: game.settings, step: 'settings', game, used: [] }, storage)

    expect(loadAlias([], storage)).toMatchObject({ game: null, step: 'home', used: ['cat'] })
  })
})
