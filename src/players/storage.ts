import { DEFAULT_PLAYERS, MAX_NAME_LENGTH, MAX_PLAYERS } from './players'

export const PLAYERS_KEY = 'razom.players'

/** Reads the saved player names, falling back to two empty rows. */
export function loadPlayers(
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
): string[] {
  try {
    const raw: unknown = JSON.parse(storage?.getItem(PLAYERS_KEY) ?? 'null')
    if (Array.isArray(raw) && raw.length > 0 && raw.length <= MAX_PLAYERS) {
      const names = raw.filter((name): name is string => typeof name === 'string')
      if (names.length === raw.length) return names.map((name) => name.slice(0, MAX_NAME_LENGTH))
    }
  } catch {
    // Unreadable or blocked storage: start fresh.
  }
  return [...DEFAULT_PLAYERS]
}

export function savePlayers(
  names: readonly string[],
  storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage,
): void {
  try {
    storage?.setItem(PLAYERS_KEY, JSON.stringify(names))
  } catch {
    // Private mode or a full disk: the list just won't survive a reload.
  }
}

export function clearPlayers(
  storage: Pick<Storage, 'removeItem'> | undefined = globalThis.localStorage,
): void {
  try {
    storage?.removeItem(PLAYERS_KEY)
  } catch {
    // Blocked storage holds nothing to clear.
  }
}
