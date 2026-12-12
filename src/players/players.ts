/**
 * The shared list of players. Set it up once and every individual game starts
 * from the same names, so switching from Who's Closer to Who's First needs no
 * retyping. Pure functions only, so the React Native app can reuse them.
 */

/** Spy takes the most players of any game. */
export const MAX_PLAYERS = 20
export const MAX_NAME_LENGTH = 20

/** A new phone starts with two empty rows: no game takes fewer. */
export const DEFAULT_PLAYERS: readonly string[] = ['', '']

export type PlayersError = 'duplicateNames' | 'tooMany'

export function renamePlayer(names: readonly string[], index: number, name: string): string[] {
  return names.map((current, i) => (i === index ? name.slice(0, MAX_NAME_LENGTH) : current))
}

export function addPlayer(names: readonly string[]): string[] {
  return names.length < MAX_PLAYERS ? [...names, ''] : [...names]
}

export function removePlayer(names: readonly string[], index: number): string[] {
  return names.filter((_, i) => i !== index)
}

/** Fills empty names with a default such as "Player 3". */
export function resolveNames(
  names: readonly string[],
  defaultName: (number: number) => string,
): string[] {
  return names.map((name, index) => name.trim() || defaultName(index + 1))
}

/** Checks the names a game is about to start with. */
export function checkPlayers(names: readonly string[], maxPlayers: number): PlayersError | null {
  if (names.length > maxPlayers) return 'tooMany'
  const lower = names.map((name) => name.trim().toLocaleLowerCase())
  return new Set(lower).size === lower.length ? null : 'duplicateNames'
}

/**
 * Makes sure a game gets at least its minimum number of rows. Extra rows are
 * kept: the player list belongs to the whole evening, not to one game.
 */
export function padPlayers(names: readonly string[], minPlayers: number): string[] {
  const padding = Math.max(0, minPlayers - names.length)
  return [...names, ...Array.from({ length: padding }, () => '')]
}

/** Each player keeps one colour in every game, from the `--player-N` tokens. */
export function playerColor(index: number): string {
  return `var(--player-${(index % 12) + 1})`
}
