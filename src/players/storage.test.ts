import { describe, expect, it } from 'vitest'
import { loadPlayers, savePlayers } from './storage'

function memoryStorage(initial: string | null = null) {
  let value = initial
  return {
    getItem: () => value,
    setItem: (_key: string, next: string) => {
      value = next
    },
  }
}

describe('players storage', () => {
  it('round-trips the list', () => {
    const storage = memoryStorage()
    savePlayers(['Ann', 'Bo', 'Cy'], storage)
    expect(loadPlayers(storage)).toEqual(['Ann', 'Bo', 'Cy'])
  })

  it('starts with two empty rows when nothing usable is saved', () => {
    expect(loadPlayers(memoryStorage())).toEqual(['', ''])
    expect(loadPlayers(memoryStorage('nope'))).toEqual(['', ''])
    expect(loadPlayers(memoryStorage('["Ann", 3]'))).toEqual(['', ''])
    expect(loadPlayers(memoryStorage('[]'))).toEqual(['', ''])
  })
})
