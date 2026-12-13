import type { Mode } from '@shared/games/who-am-i/whoAmI'
import { useGameTheme } from '@/theme/themeContext'

/** "Yes or no" keeps the prototype's sunny yellow buttons; the timed mode uses violet. */
export function useModeButton(mode: Mode): { accent?: string; onAccent?: string } {
  const theme = useGameTheme()
  return mode === 'fast' ? {} : { accent: theme.accent2, onAccent: theme.onAccent2 }
}
