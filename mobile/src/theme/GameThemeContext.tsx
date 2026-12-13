import type { ReactNode } from 'react'
import type { GameId } from '@shared/games/registry'
import { gameTheme } from './gameThemes'
import { ThemeContext } from './themeContext'

/**
 * Gives every block inside a game that game's colours, the way `data-game`
 * on <html> recolours the web app. Outside a game the bonfire amber applies.
 */
export function GameThemeProvider({ game, children }: { game: GameId; children: ReactNode }) {
  return <ThemeContext.Provider value={gameTheme(game)}>{children}</ThemeContext.Provider>
}
