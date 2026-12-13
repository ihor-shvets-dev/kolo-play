import type { GameId } from '@shared/games/registry'
import { colors } from './tokens'

/**
 * Each game has its own glow, like `src/styles/game-themes.css` on the web.
 * Only the accents change; the gray-black base stays the same everywhere.
 */
export interface GameTheme {
  accent: string
  onAccent: string
  accent2: string
  onAccent2: string
  /** The soft light behind the screen: a wide one below, a smaller one top left. */
  glow: string
  glowTop: string
  /** The big card a game deals from, if it has one. */
  card: string
  cardDeep: string
  onCard: string
}

export const bonfire: GameTheme = {
  accent: colors.accent,
  onAccent: colors.onAccent,
  accent2: '#fb923c',
  onAccent2: colors.onAccent,
  glow: 'rgba(245, 158, 11, 0.12)',
  glowTop: 'rgba(251, 146, 60, 0.1)',
  card: colors.surfaceRaised,
  cardDeep: colors.surface,
  onCard: colors.text,
}

const THEMES: Record<GameId, GameTheme> = {
  crocodile: {
    accent: '#3fae6b',
    onAccent: '#0c1f14',
    accent2: '#8ee6a4',
    onAccent2: '#0c1f14',
    glow: 'rgba(63, 174, 107, 0.16)',
    glowTop: 'rgba(127, 216, 143, 0.1)',
    card: '#2f7a4d',
    cardDeep: '#1e5235',
    onCard: '#f4ffee',
  },
  'whos-closer': {
    accent: '#7a93ff',
    onAccent: '#0f0f0f',
    accent2: '#ffd23f',
    onAccent2: '#1a1a1a',
    glow: 'rgba(122, 147, 255, 0.16)',
    glowTop: 'rgba(255, 210, 63, 0.14)',
    card: '#5b74f0',
    cardDeep: '#3c51c4',
    onCard: '#ffffff',
  },
  spy: {
    accent: '#f2c14e',
    onAccent: '#2b2416',
    accent2: '#fff4dc',
    onAccent2: '#2b2416',
    glow: 'rgba(242, 193, 78, 0.13)',
    glowTop: 'rgba(255, 244, 220, 0.05)',
    card: '#f2c14e',
    cardDeep: '#fff4dc',
    onCard: '#2b2416',
  },
  alias: {
    accent: '#ff8a1f',
    onAccent: '#1a0e00',
    accent2: '#4fb8ff',
    onAccent2: '#0f0f0f',
    glow: 'rgba(255, 128, 20, 0.2)',
    glowTop: 'rgba(56, 170, 255, 0.16)',
    card: '#ffd45c',
    cardDeep: '#ffb020',
    onCard: '#1a0e00',
  },
  'whos-first': {
    accent: '#ffb23f',
    onAccent: '#1d1206',
    accent2: '#ff5d6f',
    onAccent2: '#ffffff',
    glow: 'rgba(255, 93, 111, 0.2)',
    glowTop: 'rgba(255, 178, 63, 0.24)',
    card: '#ffb23f',
    cardDeep: '#ff5d6f',
    onCard: '#1d1206',
  },
  'guess-the-word': {
    accent: '#4ccb7a',
    onAccent: '#07210f',
    accent2: '#ff6b5f',
    onAccent2: '#1a0705',
    glow: 'rgba(255, 90, 80, 0.16)',
    glowTop: 'rgba(76, 203, 122, 0.18)',
    card: colors.surfaceRaised,
    cardDeep: '#16301f',
    onCard: colors.text,
  },
  'who-am-i': {
    accent: '#9b5cff',
    onAccent: '#170a2e',
    accent2: '#ffc93c',
    onAccent2: '#231a00',
    glow: 'rgba(155, 92, 255, 0.16)',
    glowTop: 'rgba(255, 201, 60, 0.1)',
    card: '#9b5cff',
    cardDeep: '#7a2ee0',
    onCard: '#170a2e',
  },
  'would-you-rather': {
    accent: '#ff3b4f',
    onAccent: '#1a0507',
    accent2: '#3d7bff',
    onAccent2: '#ffffff',
    glow: 'rgba(61, 123, 255, 0.16)',
    glowTop: 'rgba(255, 59, 79, 0.18)',
    card: '#ff3b4f',
    cardDeep: '#3d7bff',
    onCard: '#ffffff',
  },
}

export function gameTheme(id: GameId): GameTheme {
  return THEMES[id]
}

/** Guess the Word's fridge-magnet letters cycle through these colours. */
export const MAGNETS = ['#ff6b5f', '#64a6ff', '#ffc93d', '#4ccb7a', '#b48ef2'] as const
