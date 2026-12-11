import { useEffect } from 'react'
import type { GameId } from '../../games/registry'

/** Gives the whole page the game's own colours (see styles/game-themes.css) while it is open. */
export function useGameTheme(id: GameId | undefined) {
  useEffect(() => {
    if (!id) return
    const root = document.documentElement
    root.dataset.game = id
    return () => {
      delete root.dataset.game
    }
  }, [id])
}
