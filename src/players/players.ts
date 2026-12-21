/**
 * The shared list of players. Set it up once and every individual game starts
 * from the same names, so switching from Who's Closer to Who's First needs no
 * retyping. Pure functions only, so they are easy to test.
 */

/** Spy takes the most players of any game. */
export const MAX_PLAYERS = 20
export const MAX_NAME_LENGTH = 20
/** How many `--player-N` colour tokens there are to pick from. */
export const COLOR_COUNT = 16

export type PlayersError = 'duplicateNames' | 'tooMany'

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
 * The colour of the player in seat `index`: the one picked in the player list
 * (`--seat-N`, set from the saved list), else a default `--player-N` token.
 */
export function playerColor(index: number): string {
  return `var(--seat-${index + 1}, var(--player-${(index % COLOR_COUNT) + 1}))`
}
