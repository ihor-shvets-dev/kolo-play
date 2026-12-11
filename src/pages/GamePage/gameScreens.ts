import type { ComponentType } from 'react'
import type { GameId } from '../../games/registry'
import { CrocodilePage } from '../CrocodilePage/CrocodilePage'

/** The playable screen of each game. Games without one show the coming-soon placeholder. */
export const GAME_SCREENS: Partial<Record<GameId, ComponentType>> = {
  crocodile: CrocodilePage,
}
