/**
 * Everyone at the table, each with their own colour, and the teams they are
 * split into. Set it up once: individual games read the players, team games
 * read the teams. Pure functions only, so they are easy to test.
 */
import { shuffle, type RandomSource } from '../games/shared/shuffle'
import { MAX_NAME_LENGTH, MAX_PLAYERS } from './players'

/** How many `--player-N` colour tokens there are to pick from. */
export const COLOR_COUNT = 12
export const MIN_TEAMS = 2
export const MAX_TEAMS = 6

export interface Player {
  /** Stays the same when players are renamed or removed, so teams can point at it. */
  id: number
  name: string
  /** Index of the player's `--player-N` colour. */
  color: number
}

export interface Team {
  name: string
  color: number
  /** Player ids, in the order the team plays. */
  members: number[]
}

export interface Roster {
  players: Player[]
  teams: Team[]
}

/** A new phone starts with two empty rows: no game takes fewer. */
export const DEFAULT_ROSTER: Roster = {
  players: [
    { id: 1, name: '', color: 0 },
    { id: 2, name: '', color: 1 },
  ],
  teams: [],
}

/** The CSS colour for a colour index. */
export function colorToken(color: number): string {
  return `var(--player-${(color % COLOR_COUNT) + 1})`
}

/** The first colour nobody uses yet, or the least used one once all are taken. */
export function freeColor(taken: readonly number[]): number {
  const uses = Array.from({ length: COLOR_COUNT }, (_, color) =>
    taken.reduce((count, used) => count + (used === color ? 1 : 0), 0),
  )
  return uses.indexOf(Math.min(...uses))
}

function nextId(players: readonly Player[]): number {
  return Math.max(0, ...players.map((player) => player.id)) + 1
}

export function addPlayer(roster: Roster): Roster {
  if (roster.players.length >= MAX_PLAYERS) return roster
  const player: Player = {
    id: nextId(roster.players),
    name: '',
    color: freeColor(roster.players.map((current) => current.color)),
  }
  return { ...roster, players: [...roster.players, player] }
}

/** Adds empty rows until the list has `count` players. Extra rows are kept. */
export function padRoster(roster: Roster, count: number): Roster {
  let padded = roster
  while (padded.players.length < Math.min(count, MAX_PLAYERS)) padded = addPlayer(padded)
  return padded
}

/**
 * Sets how many players there are in one go: adds empty rows, or drops rows
 * from the end of the list (and from their teams).
 */
export function setPlayerCount(roster: Roster, count: number): Roster {
  const size = Math.min(count, MAX_PLAYERS)
  let resized = padRoster(roster, size)
  for (const player of resized.players.slice(size)) resized = removePlayer(resized, player.id)
  return resized
}

export function renamePlayer(roster: Roster, id: number, name: string): Roster {
  return updatePlayer(roster, id, { name: name.slice(0, MAX_NAME_LENGTH) })
}

export function recolorPlayer(roster: Roster, id: number, color: number): Roster {
  return updatePlayer(roster, id, { color })
}

function updatePlayer(roster: Roster, id: number, patch: Partial<Player>): Roster {
  return {
    ...roster,
    players: roster.players.map((player) => (player.id === id ? { ...player, ...patch } : player)),
  }
}

/** Removes a player from the table and from their team. */
export function removePlayer(roster: Roster, id: number): Roster {
  return {
    players: roster.players.filter((player) => player.id !== id),
    teams: roster.teams.map((team) => ({
      ...team,
      members: team.members.filter((member) => member !== id),
    })),
  }
}

/** Players who are in no team yet, e.g. added after the split. */
export function benchedPlayers(roster: Roster): Player[] {
  const placed = new Set(roster.teams.flatMap((team) => team.members))
  return roster.players.filter((player) => !placed.has(player.id))
}

/**
 * Deals every player into `count` teams at random, as evenly as possible.
 * Teams that already exist keep their name and colour; new ones get a name
 * from `names` that no other team has.
 */
export function splitIntoTeams(
  roster: Roster,
  count: number,
  names: readonly string[],
  random: RandomSource = Math.random,
): Roster {
  const size = Math.min(MAX_TEAMS, Math.max(MIN_TEAMS, count))
  const teams: Team[] = roster.teams.slice(0, size).map((team) => ({ ...team, members: [] }))
  while (teams.length < size) {
    const taken = new Set(teams.map((team) => team.name))
    const free = names.filter((name) => !taken.has(name))
    teams.push({
      name: free[Math.floor(random() * free.length)] ?? '',
      color: freeColor(teams.map((team) => team.color)),
      members: [],
    })
  }
  shuffle(
    roster.players.map((player) => player.id),
    random,
  ).forEach((id, index) => teams[index % size]?.members.push(id))
  return { ...roster, teams }
}

/** Moves a player into another team (`null`: out of every team), at the end of its list. */
export function movePlayer(roster: Roster, id: number, team: number | null): Roster {
  return {
    ...roster,
    teams: roster.teams.map((current, index) => {
      const members = current.members.filter((member) => member !== id)
      return { ...current, members: index === team ? [...members, id] : members }
    }),
  }
}

export function renameTeam(roster: Roster, index: number, name: string): Roster {
  return {
    ...roster,
    teams: roster.teams.map((team, i) =>
      i === index ? { ...team, name: name.slice(0, MAX_NAME_LENGTH) } : team,
    ),
  }
}

export function recolorTeam(roster: Roster, index: number, color: number): Roster {
  return {
    ...roster,
    teams: roster.teams.map((team, i) => (i === index ? { ...team, color } : team)),
  }
}

/** Gives every team a different random name from `names`. */
export function nameTeamsAtRandom(
  roster: Roster,
  names: readonly string[],
  random: RandomSource = Math.random,
): Roster {
  const picked = shuffle(names, random)
  return {
    ...roster,
    teams: roster.teams.map((team, index) => ({ ...team, name: picked[index] ?? team.name })),
  }
}

/** Forgets the teams but keeps the players. */
export function clearTeams(roster: Roster): Roster {
  return { ...roster, teams: [] }
}

/** True when there are teams and each has at least one player. */
export function hasTeams(roster: Roster): boolean {
  return roster.teams.length >= MIN_TEAMS && roster.teams.every((team) => team.members.length > 0)
}

/** True when everyone plays in exactly `count` teams, none of them empty. */
export function isSplitInto(roster: Roster, count: number): boolean {
  return roster.teams.length === count && hasTeams(roster) && benchedPlayers(roster).length === 0
}

/** The teams with their players' names, for a team game. Blank names get defaults. */
export function teamLineups(
  roster: Roster,
  teamName: (number: number) => string,
  playerName: (number: number) => string,
): { name: string; color: number; members: string[] }[] {
  const seats = new Map(roster.players.map((player, index) => [player.id, { player, index }]))
  return roster.teams.map((team, index) => ({
    name: team.name.trim() || teamName(index + 1),
    color: team.color,
    members: team.members.flatMap((id) => {
      const seat = seats.get(id)
      return seat ? [seat.player.name.trim() || playerName(seat.index + 1)] : []
    }),
  }))
}
