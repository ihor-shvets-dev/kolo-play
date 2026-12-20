/**
 * Alias: teams take turns. One player explains words to their own team
 * without saying them, against the clock. Guessed words score, skipped words
 * may cost a point, and the last word on the clock can be stolen by any team.
 *
 * Pure functions over plain state, no React and no timers, so the rules can
 * be reused in the mobile app. The clock lives in the UI, which calls
 * `timeUp` when it runs out. Randomness is injected for deterministic tests.
 */
import { wordPool, type Difficulty, type WordList } from '../shared/difficulty'
import type { RandomSource } from '../shared/shuffle'

export {
  DIFFICULTIES,
  isDifficulty,
  LEVELS,
  type Difficulty,
  type Level,
  type WordList,
} from '../shared/difficulty'

export const DURATIONS = [30, 45, 60, 90, 120] as const
/** Alias scores a point a word, so its quick picks for points to win run higher. */
export const TARGET_PRESETS = [20, 30, 50, 75, 100] as const
export const MIN_TEAMS = 2
export const MAX_TEAMS = 6
export const MAX_NAME_LENGTH = 24

/** How many recent words to remember so they don't come up again soon. */
const MEMORY = 800

export interface Settings {
  difficulty: Difficulty
  /** Seconds per round. */
  duration: number
  /** Points needed to win. */
  target: number
  /** A skipped word costs a point. */
  penalty: boolean
  /** When time runs out, any team may guess the last word. */
  lastWordForAll: boolean
}

export const defaultSettings: Settings = {
  difficulty: 'medium',
  duration: 60,
  target: 50,
  penalty: true,
  lastWordForAll: true,
}

export interface Team {
  name: string
  /** Index of the team's colour, kept for the whole game. */
  color: number
  score: number
  /** The players, in the order they take turns explaining. Empty when the team has no names. */
  members?: readonly string[]
}

export interface Game {
  teams: Team[]
  settings: Settings
  /** Index of the team explaining next. */
  turn: number
  /** Counts full circles of turns, starting at 1. */
  round: number
  /** Recently drawn words, so they don't repeat until the pool runs low. */
  used: string[]
  /** Set when teams tied at or above the target: one more circle is played. */
  tiedAt: number | null
  over: boolean
}

export interface RoundWord {
  word: string
  guessed: boolean
  /** Drawn before time ran out but answered after: a skip never costs a point. */
  last?: boolean
}

/**
 * `play`: the clock runs. `lastWord`: time is up but the word on screen can
 * still be explained. `review`: the team checks the words before scoring.
 */
export type Stage = 'play' | 'lastWord' | 'review'

export interface Round {
  stage: Stage
  words: RoundWord[]
  current: string | null
  /** The last word when any team may guess it, and which team did (null: nobody). */
  shared: { word: string; team: number | null } | null
}

/** A team name for a new team: an unused one from `names`, else a numbered default. */
export function pickTeamName(
  teams: readonly Pick<Team, 'name'>[],
  names: readonly string[],
  fallback: (number: number) => string,
  random: RandomSource = Math.random,
  except?: string,
): string {
  const taken = new Set(teams.map((team) => team.name))
  const free = names.filter((name) => !taken.has(name) && name !== except)
  return free[Math.floor(random() * free.length)] ?? fallback(teams.length + 1)
}

/** The lowest colour index not used by another team. */
export function freeColor(teams: readonly Pick<Team, 'color'>[]): number {
  const used = new Set(teams.map((team) => team.color))
  for (let color = 0; color < MAX_TEAMS; color++) if (!used.has(color)) return color
  return 0
}

export function startGame(
  teams: readonly Pick<Team, 'name' | 'color' | 'members'>[],
  settings: Settings,
  defaultName: (number: number) => string,
  used: readonly string[] = [],
): Game {
  return {
    teams: teams.map((team, index) => ({
      name: team.name.trim() || defaultName(index + 1),
      color: team.color,
      score: 0,
      members: team.members ?? [],
    })),
    settings,
    turn: 0,
    round: 1,
    used: [...used],
    tiedAt: null,
    over: false,
  }
}

/**
 * Draws a word that hasn't come up recently or in this round. Once fewer than
 * five fresh words are left, the pool's words are forgotten and reused.
 */
function draw(game: Game, round: Round, words: WordList, random: RandomSource): [Game, Round] {
  const all = wordPool(words, game.settings.difficulty)
  let used = game.used
  let fresh = all.filter((word) => !used.includes(word))
  if (fresh.length < 5) {
    const inPool = new Set(all)
    used = used.filter((word) => !inPool.has(word))
    fresh = [...all]
  }
  const inRound = new Set(round.words.map((entry) => entry.word))
  const notInRound = fresh.filter((word) => !inRound.has(word))
  const candidates = notInRound.length > 0 ? notInRound : fresh

  const word = candidates[Math.floor(random() * candidates.length)] ?? null
  if (word === null) return [game, { ...round, current: null }]
  return [
    { ...game, used: [...used, word].slice(-MEMORY) },
    { ...round, current: word },
  ]
}

export function startRound(
  game: Game,
  words: WordList,
  random: RandomSource = Math.random,
): [Game, Round] {
  return draw(game, { stage: 'play', words: [], current: null, shared: null }, words, random)
}

/** The team guessed (true) or skipped (false) the word on screen. */
export function answer(
  game: Game,
  round: Round,
  guessed: boolean,
  words: WordList,
  random: RandomSource = Math.random,
): [Game, Round] {
  const word = round.current
  if (word === null || round.stage === 'review') return [game, round]

  if (round.stage === 'lastWord') {
    if (game.settings.lastWordForAll) {
      return [
        game,
        {
          ...round,
          stage: 'review',
          current: null,
          shared: { word, team: guessed ? game.turn : null },
        },
      ]
    }
    const scored = [...round.words, { word, guessed, last: true }]
    return [game, { ...round, stage: 'review', current: null, words: scored }]
  }

  return draw(game, { ...round, words: [...round.words, { word, guessed }] }, words, random)
}

/** The clock ran out. The word on screen can still be explained and answered. */
export function timeUp(round: Round): Round {
  if (round.stage !== 'play') return round
  return round.current === null ? endRound(round) : { ...round, stage: 'lastWord' }
}

/** Ends the round early (from pause). The word on screen is not counted. */
export function endRound(round: Round): Round {
  return { ...round, stage: 'review', current: null }
}

/** Review: flips a word between guessed and skipped. */
export function toggleWord(round: Round, index: number): Round {
  return {
    ...round,
    words: round.words.map((entry, i) =>
      i === index ? { ...entry, guessed: !entry.guessed } : entry,
    ),
  }
}

/** Review: picks which team guessed the shared last word (null: nobody). */
export function setSharedTeam(round: Round, team: number | null): Round {
  return round.shared ? { ...round, shared: { ...round.shared, team } } : round
}

/** Points the explaining team gets for its words (not counting a shared last word). */
export function roundPoints(round: Round, penalty: boolean): number {
  return round.words.reduce(
    (sum, entry) => sum + (entry.guessed ? 1 : penalty && !entry.last ? -1 : 0),
    0,
  )
}

/**
 * Adds the round's points and passes the turn. After a full circle, a team at
 * or above the target with the top score alone wins; a tie plays another circle.
 */
export function applyRound(game: Game, round: Round): Game {
  const points = roundPoints(round, game.settings.penalty)
  const shared = round.shared?.team ?? null
  const teams = game.teams.map((team, index) => ({
    ...team,
    score: team.score + (index === game.turn ? points : 0) + (index === shared ? 1 : 0),
  }))
  const turn = (game.turn + 1) % teams.length
  const next: Game = { ...game, teams, turn, tiedAt: null }
  if (turn !== 0) return next

  const top = Math.max(...teams.map((team) => team.score))
  if (top >= game.settings.target) {
    if (leaders(next).length === 1) return { ...next, over: true }
    return { ...next, tiedAt: top, round: game.round + 1 }
  }
  return { ...next, round: game.round + 1 }
}

export function endGame(game: Game): Game {
  return { ...game, over: true }
}

/** Same teams and settings, scores back to zero. */
export function playAgain(game: Game): Game {
  return {
    ...game,
    teams: game.teams.map((team) => ({ ...team, score: 0 })),
    turn: 0,
    round: 1,
    tiedAt: null,
    over: false,
  }
}

/** Indexes of every team tied for the top score. */
export function leaders(game: Game): number[] {
  const top = Math.max(...game.teams.map((team) => team.score))
  return game.teams.flatMap((team, index) => (team.score === top ? [index] : []))
}

/** Team indexes sorted by score, highest first. */
export function ranking(game: Game): number[] {
  return game.teams
    .map((_, index) => index)
    .sort((a, b) => (game.teams[b]?.score ?? 0) - (game.teams[a]?.score ?? 0))
}

/**
 * Who explains for the team on turn: each team plays once a circle, so its
 * players take turns circle by circle. Null when the team has no names.
 */
export function explainer(game: Game): string | null {
  const members = game.teams[game.turn]?.members ?? []
  return members[(game.round - 1) % members.length] ?? null
}
