import type { ComponentType } from 'react'
import type { GameId } from '@shared/games/registry'
import { AliasScreen } from './alias/AliasScreen'
import { CrocodileScreen } from './crocodile/CrocodileScreen'
import { GuessTheWordScreen } from './guess-the-word/GuessTheWordScreen'
import { SpyScreen } from './spy/SpyScreen'
import { WhoAmIScreen } from './who-am-i/WhoAmIScreen'
import { WhosCloserScreen } from './whos-closer/WhosCloserScreen'
import { WhosFirstScreen } from './whos-first/WhosFirstScreen'
import { WouldYouRatherScreen } from './would-you-rather/WouldYouRatherScreen'

/** Each game's screen, by id. A game shows on the home screen once it is listed here. */
export const GAME_SCREENS: Partial<Record<GameId, ComponentType>> = {
  crocodile: CrocodileScreen,
  'whos-closer': WhosCloserScreen,
  spy: SpyScreen,
  alias: AliasScreen,
  'whos-first': WhosFirstScreen,
  'guess-the-word': GuessTheWordScreen,
  'who-am-i': WhoAmIScreen,
  'would-you-rather': WouldYouRatherScreen,
}
