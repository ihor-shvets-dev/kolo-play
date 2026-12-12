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

export const GAME_IDS = [
  'crocodile',
  'whos-closer',
  'spy',
  'alias',
  'whos-first',
  'guess-the-word',
  'who-am-i',
  'would-you-rather',
] as const
export type GameId = (typeof GAME_IDS)[number]

export const GAMES: readonly GameInfo[] = [
  { id: 'crocodile', emoji: '🐊', minPlayers: 3, status: 'available' },
  { id: 'whos-closer', emoji: '🎯', minPlayers: 2, maxPlayers: 12, status: 'available' },
  { id: 'spy', emoji: '🕵️', minPlayers: 3, maxPlayers: 20, status: 'available' },
  { id: 'alias', emoji: '🗣️', minPlayers: 4, status: 'available' },
  { id: 'whos-first', emoji: '⚡', minPlayers: 2, maxPlayers: 12, status: 'available' },
  { id: 'guess-the-word', emoji: '🔤', minPlayers: 2, status: 'available' },
  { id: 'who-am-i', emoji: '🤔', minPlayers: 2, status: 'available' },
  { id: 'would-you-rather', emoji: '⚖️', minPlayers: 2, status: 'available' },
]

export function findGame(id: string | undefined): GameInfo | undefined {
  return GAMES.find((game) => game.id === id)
}
