import {
  categoryOf,
  defaultSettings,
  normalizeSettings,
  SPY_MODES,
  type Round,
  type SpySettings,
} from './spy'
import { LOCATION_CATEGORIES, type LocationId } from './locations/bank'

const STORAGE_KEY = 'razom.spy'
const ROUND_KEY = 'razom.spy-round'

export function loadSpySettings(
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
): SpySettings {
  try {
    const raw: unknown = JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null')
    if (typeof raw !== 'object' || raw === null) return defaultSettings
    const record = raw as Record<string, unknown>
    const saved: unknown[] = Array.isArray(record.categories) ? record.categories : []
    const categories = LOCATION_CATEGORIES.filter((category) => saved.includes(category))
    return normalizeSettings({
      mode: SPY_MODES.find((mode) => mode === record.mode) ?? defaultSettings.mode,
      players: typeof record.players === 'number' ? record.players : defaultSettings.players,
      spies: typeof record.spies === 'number' ? record.spies : defaultSettings.spies,
      categories: categories.length > 0 ? categories : defaultSettings.categories,
    })
  } catch {
    return defaultSettings
  }
}

export function saveSpySettings(
  settings: SpySettings,
  storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage,
): void {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Storage can be full or blocked in private browsing; the game still works without it.
  }
}

/**
 * The round in progress, or null. It comes back with the next player's card face down, so
 * nobody sees someone else's. A revealed round is over and makes way for a new one.
 */
export function loadSpyRound(
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
): Round | null {
  try {
    const round = parseRound(JSON.parse(storage?.getItem(ROUND_KEY) ?? 'null'))
    return round && !round.revealed ? round : null
  } catch {
    return null
  }
}

export function saveSpyRound(
  round: Round | null,
  storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage,
): void {
  try {
    storage?.setItem(ROUND_KEY, JSON.stringify(round))
  } catch {
    // The round still works, it just can't be picked up later.
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0

function parseRound(value: unknown): Round | null {
  if (!isRecord(value) || !isRecord(value.deal) || !Array.isArray(value.names)) return null
  const { deal, names, seen } = value
  const isLocation = (id: unknown) => categoryOf(id as LocationId) !== undefined
  const isSeat = (seat: unknown) => isCount(seat) && seat < names.length
  const valid =
    names.every((name) => typeof name === 'string') &&
    deal.players === names.length &&
    isLocation(deal.location) &&
    (deal.decoy === undefined || isLocation(deal.decoy)) &&
    Array.isArray(deal.spies) &&
    deal.spies.length > 0 &&
    deal.spies.every(isSeat) &&
    isSeat(deal.starter) &&
    isCount(seen) &&
    typeof value.revealed === 'boolean'
  return valid ? (value as unknown as Round) : null
}
