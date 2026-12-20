import { describe, expect, it } from 'vitest'
import { checkPlayers, resolveNames } from './players'

describe('players', () => {
  it('fills blank names with defaults', () => {
    expect(resolveNames(['Ann', ' ', 'Bo'], (number) => `Player ${number}`)).toEqual([
      'Ann',
      'Player 2',
      'Bo',
    ])
  })

  it('rejects duplicate names, ignoring case and spaces', () => {
    expect(checkPlayers(['Ann', ' ann'], 12)).toBe('duplicateNames')
    expect(checkPlayers(['Ann', 'Bo'], 12)).toBeNull()
  })

  it('rejects more players than the game takes', () => {
    expect(checkPlayers(['A', 'B', 'C'], 2)).toBe('tooMany')
  })
})
