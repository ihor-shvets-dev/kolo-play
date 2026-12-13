import type { ComponentType } from 'react'
import type { GameId } from '@shared/games/registry'
import { CrocodileScreen } from './crocodile/CrocodileScreen'
import { SpyScreen } from './spy/SpyScreen'
import { WhosCloserScreen } from './whos-closer/WhosCloserScreen'

/** Each game's screen, by id. A game shows on the home screen once it is listed here. */
export const GAME_SCREENS: Partial<Record<GameId, ComponentType>> = {
  crocodile: CrocodileScreen,
  'whos-closer': WhosCloserScreen,
  spy: SpyScreen,
}
