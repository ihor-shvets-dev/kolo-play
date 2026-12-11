/**
 * The catalogue of games. Each game's name and description live in the
 * locale files under `games.<id>`, so adding a game means adding an entry
 * here and its strings in every locale.
 */
export type GameStatus = 'available' | 'comingSoon'

export interface GameInfo {
  id: GameId
  emoji: string
  minPlayers: number
  /** Omitted when there is no practical upper limit. */
  maxPlayers?: number
  status: GameStatus
}

export const GAME_IDS = ['crocodile', 'whos-closer', 'spy'] as const
export type GameId = (typeof GAME_IDS)[number]

export const GAMES: readonly GameInfo[] = [
  { id: 'crocodile', emoji: '🐊', minPlayers: 3, status: 'comingSoon' },
  { id: 'whos-closer', emoji: '🎯', minPlayers: 2, maxPlayers: 10, status: 'comingSoon' },
  { id: 'spy', emoji: '🕵️', minPlayers: 3, maxPlayers: 12, status: 'comingSoon' },
]

export function findGame(id: string | undefined): GameInfo | undefined {
  return GAMES.find((game) => game.id === id)
}
