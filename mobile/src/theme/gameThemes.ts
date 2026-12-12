import type { GameId } from '@shared/games/registry'
import { colors } from './tokens'

/**
 * Each game has its own glow, like `src/styles/game-themes.css` on the web.
 * Only the accents change; the gray-black base stays the same everywhere.
 */
export interface GameTheme {
  accent: string
  onAccent: string
  /** The big card a game deals from, if it has one. */
  card: string
  cardDeep: string
  onCard: string
}

const bonfire: GameTheme = {
  accent: colors.accent,
  onAccent: colors.onAccent,
  card: colors.surfaceRaised,
  cardDeep: colors.surface,
  onCard: colors.text,
}

const THEMES: Partial<Record<GameId, GameTheme>> = {
  crocodile: {
    accent: '#3fae6b',
    onAccent: '#0c1f14',
    card: '#2f7a4d',
    cardDeep: '#1e5235',
    onCard: '#f4ffee',
  },
}

export function gameTheme(id: GameId): GameTheme {
  return THEMES[id] ?? bonfire
}
