import { useSyncExternalStore } from 'react'
import { padPlayers } from '../../players/players'
import { clearPlayers, loadPlayers, PLAYERS_KEY, savePlayers } from '../../players/storage'

/*
 * One player list for the whole app, kept in localStorage. Every screen that
 * shows it subscribes here, so a rename in one game shows up everywhere.
 */
const listeners = new Set<() => void>()
let cache: { raw: string | null; names: string[] } | null = null

function readRaw(): string | null {
  try {
    return globalThis.localStorage?.getItem(PLAYERS_KEY) ?? null
  } catch {
    return null
  }
}

function getSnapshot(): string[] {
  const raw = readRaw()
  if (cache?.raw !== raw) cache = { raw, names: loadPlayers() }
  return cache.names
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

function setPlayers(names: readonly string[]): void {
  savePlayers(names)
  listeners.forEach((listener) => listener())
}

/** Forgets every saved name, e.g. before handing the phone to another group. */
export function forgetPlayers(): void {
  clearPlayers()
  listeners.forEach((listener) => listener())
}

/** The shared player list, padded to the game's minimum number of rows. */
export function usePlayers(minPlayers: number) {
  const saved = useSyncExternalStore(subscribe, getSnapshot)
  const names = saved.length >= minPlayers ? saved : padPlayers(saved, minPlayers)
  return { names, setPlayers }
}
