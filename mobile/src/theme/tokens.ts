/**
 * Design tokens for the mobile app. They mirror `src/styles/tokens.css` in the
 * web app: warm gray-black base, bonfire accent, never a navy-blue theme.
 * React Native has no CSS variables, so the values are repeated here; keep the
 * two files in step until both are generated from one source.
 */
export const colors = {
  bg: '#141210',
  surface: '#1d1a17',
  surfaceRaised: '#27231f',
  border: '#3a342e',
  text: '#f6efe6',
  textMuted: '#ada295',
  accent: '#f59e0b',
  onAccent: '#1a1209',
  success: '#22a06b',
  successFill: '#178350',
  danger: '#e5484d',
  dangerFill: '#c93a3f',
  onFeedback: '#ffffff',
} as const

/** Each player keeps one colour in every game (`--player-N` on the web). */
export const playerColors = [
  '#d97706',
  '#e5484d',
  '#22a06b',
  '#8b5cf6',
  '#0e9f9a',
  '#db2777',
  '#65a30d',
  '#b45309',
  '#c2410c',
  '#7c3aed',
  '#0f766e',
  '#a16207',
] as const

export function playerColor(index: number): string {
  return playerColors[index % playerColors.length] ?? colors.accent
}

export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 6: 24, 8: 32, 12: 48 } as const

export const radius = { md: 12, lg: 20, card: 30, full: 999 } as const

export const text = { sm: 14, md: 16, lg: 20, xl: 28, xxl: 36 } as const

/** Minimum size of anything a finger has to hit (Apple and Material both say 44–48). */
export const tapTarget = 48
