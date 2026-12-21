/**
 * Spy: everyone gets a card with the same secret location, except the spies,
 * whose cards say only "spy". Players then question each other out loud.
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

export interface SpySettings {
  players: number
  spies: number
  categories: LocationCategory[]
}

export const defaultSettings: SpySettings = { players: 6, spies: 1, categories: ['classic'] }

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
  return { players, spies, categories }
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
  /** Zero-based player indexes. Players see themselves numbered from 1. */
  spies: number[]
  players: number
  /** Who asks the first question. */
  starter: number
}

/** Deals one round. Returns null when no category is selected. */
export function deal(settings: SpySettings, random: RandomSource = secureRandom): Deal | null {
  const { players, spies, categories } = normalizeSettings(settings)
  const pool = locationPool(categories)
  const location = pool[Math.floor(random() * pool.length)]
  if (location === undefined) return null

  const seats = Array.from({ length: players }, (_, index) => index)
  return {
    location,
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
