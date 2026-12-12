import type { ComponentType } from 'react'
import type { GameId } from '../../games/registry'
import { AliasPage } from '../AliasPage/AliasPage'
import { CrocodilePage } from '../CrocodilePage/CrocodilePage'
import { SpyPage } from '../SpyPage/SpyPage'
import { WhoAmIPage } from '../WhoAmIPage/WhoAmIPage'
import { WhosCloserPage } from '../WhosCloserPage/WhosCloserPage'

/** The playable screen of each game. Games without one show the coming-soon placeholder. */
export const GAME_SCREENS: Partial<Record<GameId, ComponentType>> = {
  crocodile: CrocodilePage,
  'whos-closer': WhosCloserPage,
  spy: SpyPage,
  alias: AliasPage,
  'who-am-i': WhoAmIPage,
}
