import { MAX_NAME_LENGTH, MAX_PLAYERS } from './players'
import {
  COLOR_COUNT,
  DEFAULT_ROSTER,
  MAX_TEAMS,
  type Player,
  type Roster,
  type Team,
} from './roster'

export const PLAYERS_KEY = 'razom.players'

/**
 * Reads the saved players and teams, falling back to two empty rows. Older
 * versions saved a plain list of names: those get default colours and no teams.
 */
export function loadRoster(
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
): Roster {
  try {
    const raw: unknown = JSON.parse(storage?.getItem(PLAYERS_KEY) ?? 'null')
    const roster = Array.isArray(raw) ? fromNames(raw) : parseRoster(raw)
    if (roster) return roster
  } catch {
    // Unreadable or blocked storage: start fresh.
  }
  return DEFAULT_ROSTER
}

export function saveRoster(
  roster: Roster,
  storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage,
): void {
  try {
    storage?.setItem(PLAYERS_KEY, JSON.stringify(roster))
  } catch {
    // Private mode or a full disk: the list just won't survive a reload.
  }
}

function fromNames(names: unknown[]): Roster | null {
  if (!names.every((name): name is string => typeof name === 'string')) return null
  return parseRoster({
    players: names.map((name, index) => ({ id: index + 1, name, color: index % COLOR_COUNT })),
    teams: [],
  })
}

function parseRoster(raw: unknown): Roster | null {
  if (!isRecord(raw) || !Array.isArray(raw.players) || !Array.isArray(raw.teams)) return null
  const players = raw.players.filter(isPlayer)
  if (players.length !== raw.players.length || players.length === 0) return null
  if (players.length > MAX_PLAYERS) return null
  const ids = new Set(players.map((player) => player.id))
  if (ids.size !== players.length) return null
  const teams = raw.teams.filter(isTeam).slice(0, MAX_TEAMS)
  return {
    players: players.map((player) => ({ ...player, name: player.name.slice(0, MAX_NAME_LENGTH) })),
    // A player belongs to one team at most, and only if they are still at the table.
    teams: teams.map((team, index) => ({
      ...team,
      name: team.name.slice(0, MAX_NAME_LENGTH),
      members: team.members.filter(
        (id) =>
          ids.has(id) && !teams.slice(0, index).some((earlier) => earlier.members.includes(id)),
      ),
    })),
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isColor(value: unknown): value is number {
  return Number.isInteger(value) && Number(value) >= 0 && Number(value) < COLOR_COUNT
}

function isPlayer(value: unknown): value is Player {
  return (
    isRecord(value) &&
    Number.isInteger(value.id) &&
    typeof value.name === 'string' &&
    isColor(value.color)
  )
}

function isTeam(value: unknown): value is Team {
  return (
    isRecord(value) &&
    typeof value.name === 'string' &&
    isColor(value.color) &&
    Array.isArray(value.members) &&
    value.members.every((id) => Number.isInteger(id))
  )
}
