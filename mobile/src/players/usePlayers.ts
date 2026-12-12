import { useSyncExternalStore } from 'react'
import { padPlayers } from '@shared/players/players'
import { loadPlayers, savePlayers } from '@shared/players/storage'

/*
 * One player list for the whole app, saved with the web app's own format.
 * Every screen that shows it subscribes here, so a rename shows up everywhere.
 */
const listeners = new Set<() => void>()
let names: string[] | null = null

function getSnapshot(): string[] {
  names ??= loadPlayers()
  return names
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function setPlayers(next: readonly string[]): void {
  savePlayers(next)
  names = [...next]
  listeners.forEach((listener) => listener())
}

/** The shared player list, padded to the game's minimum number of rows. */
export function usePlayers(minPlayers: number) {
  const saved = useSyncExternalStore(subscribe, getSnapshot)
  const list = saved.length >= minPlayers ? saved : padPlayers(saved, minPlayers)
  return { names: list, setPlayers }
}
