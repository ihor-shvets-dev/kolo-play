import { describe, expect, it } from 'vitest'
import { COLOR_COUNT, MAX_NAME_LENGTH, MAX_PLAYERS } from './players'
import {
  addPlayer,
  benchedPlayers,
  DEFAULT_ROSTER,
  freeColor,
  hasTeams,
  movePlayer,
  nameTeamsAtRandom,
  padRoster,
  recolorPlayer,
  recolorTeam,
  removePlayer,
  renamePlayer,
  setPlayerCount,
  splitIntoTeams,
  teamLineups,
  type Roster,
} from './roster'

const NAMES = ['Owls', 'Foxes', 'Bears']

function table(count: number): Roster {
  return padRoster({ players: [], teams: [] }, count)
}

describe('roster', () => {
  it('adds players with ids and colours nobody has yet', () => {
    const roster = addPlayer(DEFAULT_ROSTER)
    expect(roster.players.map((player) => player.id)).toEqual([1, 2, 3])
    expect(roster.players.map((player) => player.color)).toEqual([0, 1, 2])
  })

  it('reuses the least used colour once every one is taken', () => {
    expect(freeColor([0, 1, 2])).toBe(3)
    expect(freeColor([...Array.from({ length: COLOR_COUNT }, (_, i) => i), 0])).toBe(1)
  })

  it('renames and recolours one player, capping the name length', () => {
    let roster = renamePlayer(DEFAULT_ROSTER, 2, 'x'.repeat(50))
    roster = recolorPlayer(roster, 2, 7)
    expect(roster.players[1]).toEqual({ id: 2, name: 'x'.repeat(MAX_NAME_LENGTH), color: 7 })
    expect(roster.players[0]).toEqual(DEFAULT_ROSTER.players[0])
  })

  it('caps the table at the most players any game takes', () => {
    expect(addPlayer(table(MAX_PLAYERS)).players).toHaveLength(MAX_PLAYERS)
  })

  it('pads up to a game’s minimum and never trims', () => {
    expect(padRoster(DEFAULT_ROSTER, 4).players).toHaveLength(4)
    expect(padRoster(table(5), 2).players).toHaveLength(5)
  })

  it('sets the number of players in one go, dropping rows from the end', () => {
    const four = setPlayerCount(DEFAULT_ROSTER, 4)
    expect(four.players.map((player) => player.id)).toEqual([1, 2, 3, 4])

    const teamed = splitIntoTeams(four, 2, NAMES, () => 0)
    const three = setPlayerCount(teamed, 3)
    expect(three.players.map((player) => player.id)).toEqual([1, 2, 3])
    expect(three.teams.flatMap((team) => team.members)).not.toContain(4)
    expect(setPlayerCount(DEFAULT_ROSTER, MAX_PLAYERS + 5).players).toHaveLength(MAX_PLAYERS)
  })

  it('recolours a team and gives every team a different random name', () => {
    const teamed = splitIntoTeams(setPlayerCount(DEFAULT_ROSTER, 6), 3, NAMES, () => 0)
    expect(recolorTeam(teamed, 1, 7).teams.map((team) => team.color)).toEqual([0, 7, 2])

    const named = nameTeamsAtRandom(teamed, NAMES, () => 0.5)
    expect(new Set(named.teams.map((team) => team.name)).size).toBe(3)
    expect(named.teams.every((team) => NAMES.includes(team.name))).toBe(true)
  })

  it('deals every player into teams as evenly as possible', () => {
    const roster = splitIntoTeams(table(7), 3, NAMES, () => 0)
    expect(roster.teams.map((team) => team.members.length)).toEqual([3, 2, 2])
    expect(roster.teams.flatMap((team) => team.members).sort()).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(new Set(roster.teams.map((team) => team.name)).size).toBe(3)
    expect(new Set(roster.teams.map((team) => team.color)).size).toBe(3)
    expect(hasTeams(roster)).toBe(true)
  })

  it('keeps team names and colours when dealing again', () => {
    const first = splitIntoTeams(table(6), 2, NAMES, () => 0)
    const again = splitIntoTeams(first, 3, NAMES, () => 0.5)
    expect(again.teams.slice(0, 2).map((team) => team.name)).toEqual(
      first.teams.map((team) => team.name),
    )
    expect(again.teams).toHaveLength(3)
  })

  it('moves a player to another team or out of every team', () => {
    const roster = splitIntoTeams(table(4), 2, NAMES, () => 0)
    const id = roster.teams[0]?.members[0] ?? 0
    const moved = movePlayer(roster, id, 1)
    expect(moved.teams[0]?.members).not.toContain(id)
    expect(moved.teams[1]?.members.at(-1)).toBe(id)
    expect(benchedPlayers(movePlayer(roster, id, null)).map((player) => player.id)).toEqual([id])
  })

  it('takes a removed player out of their team too', () => {
    const roster = splitIntoTeams(table(4), 2, NAMES, () => 0)
    const id = roster.teams[1]?.members[0] ?? 0
    const removed = removePlayer(roster, id)
    expect(removed.players.map((player) => player.id)).not.toContain(id)
    expect(removed.teams.flatMap((team) => team.members)).not.toContain(id)
  })

  it('sees new players without a team on the bench', () => {
    const roster = addPlayer(splitIntoTeams(table(4), 2, NAMES, () => 0))
    expect(benchedPlayers(roster).map((player) => player.id)).toEqual([5])
  })

  it('lists each team with its players’ names for a team game', () => {
    const roster: Roster = {
      players: [
        { id: 1, name: 'Ann', color: 0 },
        { id: 2, name: '', color: 1 },
      ],
      teams: [
        { name: '', color: 3, members: [2] },
        { name: 'Owls', color: 4, members: [1] },
      ],
    }
    expect(
      teamLineups(
        roster,
        (n) => `Team ${n}`,
        (n) => `Player ${n}`,
      ),
    ).toEqual([
      { name: 'Team 1', color: 3, members: ['Player 2'] },
      { name: 'Owls', color: 4, members: ['Ann'] },
    ])
  })
})
