import { createContext, useContext } from 'react'
import { bonfire, type GameTheme } from './gameThemes'

export const ThemeContext = createContext<GameTheme>(bonfire)

/** The colours of the game on screen (see `GameThemeProvider`). */
export function useGameTheme(): GameTheme {
  return useContext(ThemeContext)
}
