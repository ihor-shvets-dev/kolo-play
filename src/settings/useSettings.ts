import { useSyncExternalStore } from 'react'
import { loadSettings, saveSettings, SETTINGS_KEY, type Settings } from './settings'

/*
 * One settings object for the whole app, kept in localStorage. Screens
 * subscribe with useSettings(); plain modules such as the sound effects
 * read getSettings() at the moment they play.
 */
const listeners = new Set<() => void>()
let cache: { raw: string | null; settings: Settings } | null = null

function readRaw(): string | null {
  try {
    return globalThis.localStorage?.getItem(SETTINGS_KEY) ?? null
  } catch {
    return null
  }
}

export function getSettings(): Settings {
  const raw = readRaw()
  if (!cache || cache.raw !== raw) cache = { raw, settings: loadSettings() }
  return cache.settings
}

export function updateSettings(change: Partial<Settings>): void {
  const settings = { ...getSettings(), ...change }
  saveSettings(settings)
  // Cache it too, so the choice holds for this visit even where storage is blocked.
  cache = { raw: readRaw(), settings }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, getSettings)
}
