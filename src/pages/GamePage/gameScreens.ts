import type { ComponentType } from 'react'
import type { GameId } from '../../games/registry'
import { AliasPage } from '../AliasPage/AliasPage'
import { CrocodilePage } from '../CrocodilePage/CrocodilePage'
import { GuessTheWordPage } from '../GuessTheWordPage/GuessTheWordPage'
import { SpyPage } from '../SpyPage/SpyPage'
import { WhoAmIPage } from '../WhoAmIPage/WhoAmIPage'
import { WouldYouRatherPage } from '../WouldYouRatherPage/WouldYouRatherPage'
import { WhosCloserPage } from '../WhosCloserPage/WhosCloserPage'
import { WhosFirstPage } from '../WhosFirstPage/WhosFirstPage'

/** The playable screen of each game. Games without one show the coming-soon placeholder. */
export const GAME_SCREENS: Partial<Record<GameId, ComponentType>> = {
  crocodile: CrocodilePage,
  'whos-closer': WhosCloserPage,
  spy: SpyPage,
  alias: AliasPage,
  'whos-first': WhosFirstPage,
  'guess-the-word': GuessTheWordPage,
  'who-am-i': WhoAmIPage,
  'would-you-rather': WouldYouRatherPage,
}
