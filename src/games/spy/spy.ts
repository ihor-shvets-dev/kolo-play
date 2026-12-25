/**
 * Spy: everyone gets a card with the same secret location, except the spies.
 * In the classic mode their cards say only "spy"; in the hidden mode they show a
 * wrong location, so nobody knows who the spy is, not even the spy.
 * Players then question each other out loud.
 * The app's job is the fair deal, so the rules here are just setup and dealing.
 */
import { secureRandom } from '../shared/secureRandom'
import { shuffle, type RandomSource } from '../shared/shuffle'
import {
  LOCATION_CATEGORIES,
  LOCATIONS,
  type LocationCategory,
  type LocationId,
} from './locations/bank'

export const MIN_PLAYERS = 3
export const MAX_PLAYERS = 20

export const SPY_MODES = ['classic', 'hidden'] as const
export type SpyMode = (typeof SPY_MODES)[number]

export interface SpySettings {
  mode: SpyMode
  players: number
  spies: number
  categories: LocationCategory[]
}

export const defaultSettings: SpySettings = {
  mode: 'classic',
  players: 6,
  spies: 1,
  categories: ['classic'],
}

/** Spies must stay a minority: at most (players - 1) / 2, and always at least one. */
export function maxSpies(players: number): number {
  return Math.max(1, Math.floor((players - 1) / 2))
}

/** Keeps the player and spy counts in range after any change. */
export function normalizeSettings(settings: SpySettings): SpySettings {
  const players = Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, Math.round(settings.players)))
  const spies = Math.min(maxSpies(players), Math.max(1, Math.round(settings.spies)))
  const categories = LOCATION_CATEGORIES.filter((category) =>
    settings.categories.includes(category),
  )
  return { mode: settings.mode, players, spies, categories }
}

export function toggleCategory(settings: SpySettings, category: LocationCategory): SpySettings {
  const categories = settings.categories.includes(category)
    ? settings.categories.filter((current) => current !== category)
    : [...settings.categories, category]
  return normalizeSettings({ ...settings, categories })
}

/** Every location the spy might have to guess from. */
export function locationPool(categories: readonly LocationCategory[]): LocationId[] {
  return LOCATION_CATEGORIES.filter((category) => categories.includes(category)).flatMap(
    (category) => [...LOCATIONS[category]],
  )
}

export function categoryOf(location: LocationId): LocationCategory | undefined {
  return LOCATION_CATEGORIES.find((category) => LOCATIONS[category].includes(location))
}

export interface Deal {
  location: LocationId
  /** Hidden mode only: the wrong location on every spy's card. */
  decoy?: LocationId
  /** Zero-based player indexes. Players see themselves numbered from 1. */
  spies: number[]
  players: number
  /** Who asks the first question. */
  starter: number
}

/**
 * A wrong location for the spies. It comes from the same category as the real one:
 * the card names the category, and a different one would give the spy away at once.
 */
function pickDecoy(location: LocationId, random: RandomSource): LocationId | undefined {
  const category = categoryOf(location)
  const others = category ? LOCATIONS[category].filter((id) => id !== location) : []
  return others[Math.floor(random() * others.length)]
}

/** Deals one round. Returns null when no category is selected. */
export function deal(settings: SpySettings, random: RandomSource = secureRandom): Deal | null {
  const { mode, players, spies, categories } = normalizeSettings(settings)
  const pool = locationPool(categories)
  const location = pool[Math.floor(random() * pool.length)]
  if (location === undefined) return null

  const seats = Array.from({ length: players }, (_, index) => index)
  return {
    location,
    ...(mode === 'hidden' && { decoy: pickDecoy(location, random) }),
    spies: shuffle(seats, random)
      .slice(0, spies)
      .sort((a, b) => a - b),
    players,
    starter: Math.floor(random() * players),
  }
}

/** A round from the first card to the reveal. */
export interface Round {
  deal: Deal
  /** Player names, in dealing order. */
  names: string[]
  /** How many players have seen their card. */
  seen: number
  /** The location and the spies are out: the round is over. */
  revealed: boolean
}

export function startRound(dealt: Deal, names: readonly string[]): Round {
  return { deal: dealt, names: [...names], seen: 0, revealed: false }
}

/** Everyone has seen their card, so the questions can start. */
export function allDealt(round: Round): boolean {
  return round.seen >= round.deal.players
}

export function isSpy(current: Deal, player: number): boolean {
  return current.spies.includes(player)
}

/** The location on a player's card, or null for a card that says "you are the spy". */
export function cardLocation(current: Deal, player: number): LocationId | null {
  return isSpy(current, player) ? (current.decoy ?? null) : current.location
}
