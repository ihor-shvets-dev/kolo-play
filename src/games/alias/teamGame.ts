import type { Language } from '../../i18n/language'
import { WORDS as CROCODILE_WORDS } from '../crocodile/words'
import type { WordList } from '../shared/difficulty'
import { ALIAS_STORAGE_KEY, type SetupStep } from './storage'
import { WORDS as ALIAS_WORDS } from './words'

/**
 * Alias's team rounds (teams, a clock, guessed and skipped words, a target) are
 * also Crocodile's team mode. What differs: the words, where the game is saved,
 * and whether the player on turn explains or acts the words out.
 */
export interface TeamGame {
  id: 'alias' | 'crocodile'
  storageKey: string
  /**
   * Where "Change settings" leads after a game: Crocodile's first screen, which picks
   * the mode, or straight to Alias's first step, the teams.
   */
  changeSettingsStep: SetupStep
  words: Readonly<Record<Language, WordList>>
  text: {
    /** Under the team's name before a round, with {{name}}: who explains this time. */
    explainer: 'alias.ready.explainer' | null
    /** Above the team's name before a round: "Explaining now". */
    turn: 'alias.ready.explaining' | 'crocodile.teams.turn'
    /** Next to that team in the table. */
    turnTag: 'alias.ready.explainingTag' | 'crocodile.teams.turnTag'
    /** Read out during the round, with {{team}}. */
    turnTeam: 'alias.play.explainingTeam' | 'crocodile.teams.turnTeam'
    lastWordForAll: 'alias.settings.lastWordForAll.note' | 'crocodile.teams.lastWordForAll'
    /** Difficulty names with example words from the game's own lists. */
    difficulties: 'alias.settings.difficulties' | 'crocodile.difficulties'
  }
}

export const ALIAS: TeamGame = {
  id: 'alias',
  storageKey: ALIAS_STORAGE_KEY,
  changeSettingsStep: 'teams',
  words: ALIAS_WORDS,
  text: {
    explainer: 'alias.ready.explainer',
    turn: 'alias.ready.explaining',
    turnTag: 'alias.ready.explainingTag',
    turnTeam: 'alias.play.explainingTeam',
    lastWordForAll: 'alias.settings.lastWordForAll.note',
    difficulties: 'alias.settings.difficulties',
  },
}

export const CROCODILE_TEAMS: TeamGame = {
  id: 'crocodile',
  storageKey: 'razom.crocodile-teams',
  changeSettingsStep: 'home',
  words: CROCODILE_WORDS,
  text: {
    // The whole team acts, so the screen names the team, not a player.
    explainer: null,
    turn: 'crocodile.teams.turn',
    turnTag: 'crocodile.teams.turnTag',
    turnTeam: 'crocodile.teams.turnTeam',
    lastWordForAll: 'crocodile.teams.lastWordForAll',
    difficulties: 'crocodile.difficulties',
  },
}
