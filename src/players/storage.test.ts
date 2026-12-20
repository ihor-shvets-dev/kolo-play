import { describe, expect, it } from 'vitest'
import { DEFAULT_ROSTER, type Roster } from './roster'
import { loadRoster, saveRoster } from './storage'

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
  it('round-trips players and teams', () => {
    const roster: Roster = {
      players: [
        { id: 1, name: 'Ann', color: 4 },
        { id: 3, name: 'Bo', color: 0 },
      ],
      teams: [
        { name: 'Owls', color: 1, members: [3] },
        { name: 'Foxes', color: 2, members: [1] },
      ],
    }
    const storage = memoryStorage()
    saveRoster(roster, storage)
    expect(loadRoster(storage)).toEqual(roster)
  })

  it('reads the plain name list older versions saved', () => {
    expect(loadRoster(memoryStorage('["Ann","Bo"]'))).toEqual({
      players: [
        { id: 1, name: 'Ann', color: 0 },
        { id: 2, name: 'Bo', color: 1 },
      ],
      teams: [],
    })
  })

  it('drops team members who left the table or sit in two teams', () => {
    const saved = {
      players: [
        { id: 1, name: 'Ann', color: 0 },
        { id: 2, name: 'Bo', color: 1 },
      ],
      teams: [
        { name: 'A', color: 0, members: [1, 9] },
        { name: 'B', color: 1, members: [1, 2] },
      ],
    }
    const teams = loadRoster(memoryStorage(JSON.stringify(saved))).teams
    expect(teams.map((team) => team.members)).toEqual([[1], [2]])
  })

  it('starts with two empty rows when nothing usable is saved', () => {
    for (const raw of [null, 'nope', '["Ann", 3]', '[]', '{"players":[],"teams":[]}']) {
      expect(loadRoster(memoryStorage(raw))).toEqual(DEFAULT_ROSTER)
    }
  })
})
