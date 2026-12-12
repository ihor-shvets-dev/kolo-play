/**
 * Shared scoring for individual games: who won, and everyone's place.
 * Pure functions, so the React Native app can reuse them.
 */
export interface Scored {
  score: number
  /** Optional tie-break, lower is better (for example milliseconds). */
  time?: number
}

export interface Standing {
  /** Index into the players array. */
  player: number
  /** 1-based. Tied players share a place (1, 2, 2, 4). */
  place: number
}

export type Outcome = 'win' | 'draw' | 'noPoints'

/** Negative when `a` ranks above `b`, zero when they are tied. */
function compare(a: Scored, b: Scored): number {
  if (a.score !== b.score) return b.score - a.score
  if (a.time !== undefined && b.time !== undefined) return a.time - b.time
  return 0
}

export function standings(players: readonly Scored[]): Standing[] {
  const sorted = players
    .map((player, index) => ({ player, index }))
    .sort((a, b) => compare(a.player, b.player))
  return sorted.map(({ player, index }) => ({
    player: index,
    place: 1 + sorted.filter((other) => compare(other.player, player) < 0).length,
  }))
}

/** Everyone in first place, or nobody when no one scored. */
export function winners(players: readonly Scored[]): number[] {
  if (players.every((player) => player.score <= 0)) return []
  return standings(players)
    .filter((standing) => standing.place === 1)
    .map((standing) => standing.player)
}

export function outcome(players: readonly Scored[]): Outcome {
  const top = winners(players)
  if (top.length === 0) return 'noPoints'
  return top.length === 1 ? 'win' : 'draw'
}

export interface ScoredPlayer {
  name: string
  score: number
}

/** Everyone starts on zero. */
export function newScoreboard(names: readonly string[]): ScoredPlayer[] {
  return names.map((name) => ({ name, score: 0 }))
}

export function addPoint(players: readonly ScoredPlayer[], index: number): ScoredPlayer[] {
  return players.map((player, i) => (i === index ? { ...player, score: player.score + 1 } : player))
}

/** Reads a saved scoreboard, or null if anything doesn't check out. */
export function parseScoreboard(value: unknown, minPlayers: number): ScoredPlayer[] | null {
  if (!Array.isArray(value) || value.length < minPlayers) return null
  const players = value.flatMap((player: unknown) => {
    if (typeof player !== 'object' || player === null) return []
    const { name, score } = player as Record<string, unknown>
    return typeof name === 'string' && typeof score === 'number' && Number.isInteger(score)
      ? [{ name, score }]
      : []
  })
  return players.length === value.length ? players : null
}
