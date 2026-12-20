import { useEffect, useSyncExternalStore } from 'react'
import { colorToken, padRoster, type Roster } from '../../players/roster'
import { loadRoster, PLAYERS_KEY, saveRoster } from '../../players/storage'

/*
 * One list of players and teams for the whole app, kept in localStorage. Every
 * screen that shows it subscribes here, so a rename in one game shows up everywhere.
 */
const listeners = new Set<() => void>()
let cache: { raw: string | null; roster: Roster } | null = null

function readRaw(): string | null {
  try {
    return globalThis.localStorage?.getItem(PLAYERS_KEY) ?? null
  } catch {
    return null
  }
}

function getSnapshot(): Roster {
  const raw = readRaw()
  if (cache?.raw !== raw) cache = { raw, roster: loadRoster() }
  return cache.roster
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  // Another tab changed the list.
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

export function setRoster(roster: Roster): void {
  saveRoster(roster)
  listeners.forEach((listener) => listener())
}

/** The saved players and teams, with at least `minPlayers` rows. */
export function useRoster(minPlayers = 0): Roster {
  const saved = useSyncExternalStore(subscribe, getSnapshot)
  return saved.players.length >= minPlayers ? saved : padRoster(saved, minPlayers)
}

/** The shared player names, padded to the game's minimum number of rows. */
export function usePlayers(minPlayers: number) {
  const roster = useRoster(minPlayers)
  return { names: roster.players.map((player) => player.name) }
}

/**
 * Publishes each seat's picked colour as `--seat-N` on the page, so every game
 * that colours players with `playerColor(index)` shows the colours from the list.
 */
export function useSeatColors(): void {
  const { players } = useRoster()
  const colors = players.map((player) => player.color).join(',')
  useEffect(() => {
    const style = document.documentElement.style
    const seats = colors ? colors.split(',').map(Number) : []
    seats.forEach((color, index) => style.setProperty(`--seat-${index + 1}`, colorToken(color)))
    return () => seats.forEach((_, index) => style.removeProperty(`--seat-${index + 1}`))
  }, [colors])
}
