/**
 * App-wide preferences, saved on this device. The language is kept by i18n
 * (see src/i18n/language.ts); everything else lives here.
 */
export interface Settings {
  /** Timer beeps, countdowns and the winner's jingle. */
  sound: boolean
  /** Haptic taps on phones that support them. */
  vibration: boolean
  /** Stop the screen from dimming while a game is open. */
  keepScreenOn: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  sound: true,
  vibration: true,
  keepScreenOn: true,
}

export const SETTINGS_KEY = 'razom.settings'

/** Reads saved settings, keeping each valid field and defaulting the rest. */
export function loadSettings(
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
): Settings {
  try {
    const raw: unknown = JSON.parse(storage?.getItem(SETTINGS_KEY) ?? 'null')
    return parseSettings(raw)
  } catch {
    // Unreadable or blocked storage: use the defaults.
    return DEFAULT_SETTINGS
  }
}

export function saveSettings(
  settings: Settings,
  storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage,
): void {
  try {
    storage?.setItem(SETTINGS_KEY, JSON.stringify(settings))
  } catch {
    // Private mode or a full disk: the choice just won't survive a reload.
  }
}

function parseSettings(value: unknown): Settings {
  if (typeof value !== 'object' || value === null) return DEFAULT_SETTINGS
  const saved = value as Record<string, unknown>
  const settings = { ...DEFAULT_SETTINGS }
  for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof Settings)[]) {
    if (typeof saved[key] === 'boolean') settings[key] = saved[key]
  }
  return settings
}
