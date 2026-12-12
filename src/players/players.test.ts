import { describe, expect, it } from 'vitest'
import {
  addPlayer,
  checkPlayers,
  MAX_NAME_LENGTH,
  MAX_PLAYERS,
  padPlayers,
  removePlayer,
  renamePlayer,
  resolveNames,
} from './players'

describe('players', () => {
  it('adds, renames and removes players', () => {
    const names = renamePlayer(addPlayer(['Ann', 'Bo']), 2, 'Cy')
    expect(names).toEqual(['Ann', 'Bo', 'Cy'])
    expect(removePlayer(names, 1)).toEqual(['Ann', 'Cy'])
  })

  it('caps the list and the name length', () => {
    const full = Array.from({ length: MAX_PLAYERS }, (_, i) => `P${i}`)
    expect(addPlayer(full)).toHaveLength(MAX_PLAYERS)
    expect(renamePlayer(['', ''], 0, 'x'.repeat(50))[0]).toHaveLength(MAX_NAME_LENGTH)
  })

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

  it('pads the list up to a game’s minimum, never trims it', () => {
    expect(padPlayers(['Ann'], 3)).toEqual(['Ann', '', ''])
    expect(padPlayers(['A', 'B', 'C'], 2)).toEqual(['A', 'B', 'C'])
  })
})
