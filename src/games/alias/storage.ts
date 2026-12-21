import { readTarget } from '../shared/target'
import {
  defaultSettings,
  DURATIONS,
  isDifficulty,
  MAX_TEAMS,
  MIN_TEAMS,
  type Game,
  type Settings,
  type Team,
} from './alias'
import { COLOR_COUNT } from '../../players/roster'

/** Alias's key. Crocodile's team mode plays the same rounds and saves under its own key. */
export const ALIAS_STORAGE_KEY = 'razom.alias'

export type SetupStep = 'home' | 'teams' | 'settings'

export type TeamDraft = Pick<Team, 'name' | 'color' | 'members'>

/**
 * What survives a reload: the setup, the game between rounds and the words
 * already played. A round in progress does not: it starts again from "ready".
 */
export interface Saved {
  teams: TeamDraft[]
  settings: Settings
  step: SetupStep
  game: Game | null
  /** Words played in earlier games, so a new game doesn't repeat them. */
  used: string[]
}

export function freshSave(teams: TeamDraft[]): Saved {
  return { teams, settings: defaultSettings, step: 'home', game: null, used: [] }
}

export function loadAlias(
  fallbackTeams: TeamDraft[],
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
  key = ALIAS_STORAGE_KEY,
): Saved {
  const fresh = freshSave(fallbackTeams)
  try {
    const raw: unknown = JSON.parse(storage?.getItem(key) ?? 'null')
    if (!isRecord(raw)) return fresh
    const saved: Saved = {
      teams: parseTeams(raw.teams) ?? fresh.teams,
      settings: parseSettings(raw.settings),
      step: raw.step === 'teams' || raw.step === 'settings' ? raw.step : 'home',
      game: parseGame(raw.game),
      used: isStringArray(raw.used) ? raw.used : [],
    }
    // A finished game makes way for a new one, but its words stay played.
    if (saved.game?.over) return { ...saved, step: 'home', game: null, used: saved.game.used }
    return saved
  } catch {
    return fresh
  }
}

export function saveAlias(
  saved: Saved,
  storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage,
  key = ALIAS_STORAGE_KEY,
): void {
  try {
    storage?.setItem(key, JSON.stringify(saved))
  } catch {
    // Storage can be full or blocked in private browsing; the game still works without it.
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

/** Any of the player colours: teams taken from the player list can use all of them. */
function isColor(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < COLOR_COUNT
}

function parseTeams(value: unknown): TeamDraft[] | null {
  if (!Array.isArray(value) || value.length < MIN_TEAMS || value.length > MAX_TEAMS) return null
  const teams = value.flatMap((team: unknown) =>
    isRecord(team) && typeof team.name === 'string' && isColor(team.color)
      ? [
          {
            name: team.name,
            color: team.color,
            ...(isStringArray(team.members) && { members: team.members }),
          },
        ]
      : [],
  )
  return teams.length === value.length ? teams : null
}

function parseSettings(value: unknown): Settings {
  if (!isRecord(value)) return defaultSettings
  const settings = { ...defaultSettings }
  if (isDifficulty(value.difficulty)) settings.difficulty = value.difficulty
  if (DURATIONS.includes(value.duration as (typeof DURATIONS)[number])) {
    settings.duration = value.duration as number
  }
  settings.target = readTarget(value.target, settings.target)
  if (typeof value.penalty === 'boolean') settings.penalty = value.penalty
  if (typeof value.lastWordForAll === 'boolean') settings.lastWordForAll = value.lastWordForAll
  return settings
}

/** A saved game is restored only if every field checks out; otherwise it is dropped. */
function parseGame(value: unknown): Game | null {
  if (!isRecord(value)) return null
  const teams = parseTeams(value.teams)
  const scores = Array.isArray(value.teams)
    ? value.teams.map((team: unknown) => (isRecord(team) ? team.score : undefined))
    : []
  if (!teams || !scores.every((score) => typeof score === 'number' && Number.isInteger(score))) {
    return null
  }
  const valid =
    typeof value.turn === 'number' &&
    Number.isInteger(value.turn) &&
    value.turn >= 0 &&
    value.turn < teams.length &&
    typeof value.round === 'number' &&
    Number.isInteger(value.round) &&
    value.round >= 1 &&
    isStringArray(value.used) &&
    (value.tiedAt === null || typeof value.tiedAt === 'number') &&
    typeof value.over === 'boolean'
  if (!valid) return null

  return {
    teams: teams.map((team, index) => ({ ...team, score: scores[index] as number })),
    settings: parseSettings(value.settings),
    turn: value.turn as number,
    round: value.round as number,
    used: value.used as string[],
    tiedAt: value.tiedAt as number | null,
    over: value.over as boolean,
  }
}
