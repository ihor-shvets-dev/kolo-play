/**
 * The catalogue of games. Each game's name and description live in the
 * locale files under `games.<id>`, so adding a game means adding an entry
 * here and its strings in every locale.
 */
export type GameStatus = 'available' | 'comingSoon'

/**
 * Where a game plays best. Phone games are passed around the table or held
 * up to a forehead; the rest play just as well on a phone or a computer screen.
 */
export const DEVICES = ['phone', 'any'] as const
export type Device = (typeof DEVICES)[number]
/** Device order on a computer: games it plays well first, phone games last. */
export const DESKTOP_FIRST: readonly Device[] = ['any', 'phone']

export interface GameInfo {
  id: GameId
  emoji: string
  minPlayers: number
  /** Omitted when there is no practical upper limit. */
  maxPlayers?: number
  status: GameStatus
  device: Device
}

export const GAME_IDS = [
  'crocodile',
  'alias',
  'who-am-i',
  'spy',
  'whos-first',
  'guess-the-word',
  'whos-closer',
  'would-you-rather',
] as const
export type GameId = (typeof GAME_IDS)[number]

export const GAMES: readonly GameInfo[] = [
  { id: 'crocodile', emoji: '🐊', minPlayers: 3, status: 'available', device: 'phone' },
  { id: 'alias', emoji: '🗣️', minPlayers: 4, status: 'available', device: 'phone' },
  { id: 'who-am-i', emoji: '🤔', minPlayers: 2, status: 'available', device: 'phone' },
  { id: 'spy', emoji: '🕵️', minPlayers: 3, maxPlayers: 20, status: 'available', device: 'phone' },
  {
    id: 'whos-first',
    emoji: '⚡',
    minPlayers: 2,
    maxPlayers: 12,
    status: 'available',
    device: 'any',
  },
  { id: 'guess-the-word', emoji: '🔤', minPlayers: 2, status: 'available', device: 'any' },
  {
    id: 'whos-closer',
    emoji: '🎯',
    minPlayers: 2,
    maxPlayers: 12,
    status: 'available',
    device: 'any',
  },
  { id: 'would-you-rather', emoji: '⚖️', minPlayers: 2, status: 'available', device: 'any' },
]

export function findGame(id: string | undefined): GameInfo | undefined {
  return GAMES.find((game) => game.id === id)
}

/**
 * The catalogue split by device. Groups come in `order`, phone games first by default;
 * a computer passes `DESKTOP_FIRST` so the games it plays well come first. Empty groups are left out.
 */
export function gamesByDevice(
  order: readonly Device[] = DEVICES,
): { device: Device; games: GameInfo[] }[] {
  return order
    .map((device) => ({
      device,
      games: GAMES.filter((game) => game.device === device),
    }))
    .filter((group) => group.games.length > 0)
}
