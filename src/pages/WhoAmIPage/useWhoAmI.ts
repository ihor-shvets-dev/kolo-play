import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { loadWhoAmI, saveWhoAmI } from '../../games/who-am-i/storage'
import {
  addTurn,
  checkSetup,
  dealDeck,
  finishedLap,
  isOver,
  markUsed,
  rematch,
  startMatch,
  wordPool,
  type Match,
  type SetupError,
  type Settings,
  type TurnResult,
} from '../../games/who-am-i/whoAmI'
import { WORDS } from '../../games/who-am-i/words'
import { DEFAULT_LANGUAGE, isSupportedLanguage } from '../../i18n/language'
import { usePlayers } from '../../components/PlayerList/usePlayers'
import { checkPlayers, MAX_PLAYERS, resolveNames, type PlayersError } from '../../players/players'

export const MIN_PLAYERS = 2

/** Setup runs in two steps: players, then the settings with the categories. */
export type SetupStep = 'players' | 'settings'

export type Screen =
  | { name: 'setup'; step: SetupStep }
  | { name: 'home' | 'turn' | 'turnResult' | 'round' | 'results' }

/** Connects the pure «Хто я?» rules to React state, the UI language and local storage. */
export function useWhoAmI() {
  const { t, i18n } = useTranslation()
  const language = isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE
  const lists = WORDS[language]
  const [saved] = useState(loadWhoAmI)
  const [settings, setSettings] = useState(saved.settings)
  const [match, setMatch] = useState<Match | null>(saved.match)
  const [used, setUsed] = useState(saved.used)
  // A game in progress goes on from the next guesser's card.
  const [screen, setScreen] = useState<Screen>({ name: saved.match ? 'turn' : 'home' })
  const roster = usePlayers(MIN_PLAYERS)
  const names = resolveNames(roster.names, (number) => t('players.placeholder', { number }))

  // Once the winner is on screen the game is over, so there is nothing to come back to.
  const inProgress = screen.name === 'results' ? null : match
  useEffect(() => saveWhoAmI({ settings, match: inProgress, used }), [settings, inProgress, used])

  return {
    settings,
    match,
    screen,
    update: (next: Settings) => setSettings(next),
    home: () => setScreen({ name: 'home' }),
    openSetup: (step: SetupStep) => setScreen({ name: 'setup', step }),
    /** Checks one setup step before moving on. */
    checkStep: (step: SetupStep): SetupError | PlayersError | null =>
      step === 'players' ? checkPlayers(names, MAX_PLAYERS) : checkSetup(settings, lists),
    start: () => {
      setMatch(startMatch(names, settings.target, settings.shuffleOrder))
      setScreen({ name: 'turn' })
    },
    /** Fresh words for one turn. */
    dealDeck: () => dealDeck(wordPool(settings, lists), used),
    /** Records the turn, and the words the others swapped away before its last one. */
    finishTurn: (result: TurnResult, skipped: readonly string[]) => {
      setUsed(markUsed(used, [...skipped, result.word]))
      setMatch(match && addTurn(match, result))
      setScreen({ name: 'turnResult' })
    },
    /** After a turn's result: the round's results once everyone has guessed, else the next guesser. */
    next: () => setScreen({ name: match && finishedLap(match) ? 'round' : 'turn' }),
    /** After the round's results: the next round, or the winner once the game is over. */
    nextRound: () => setScreen({ name: match && isOver(match) ? 'results' : 'turn' }),
    endGame: () => setScreen({ name: 'results' }),
    playAgain: () => {
      setMatch(match && rematch(match))
      setScreen({ name: 'turn' })
    },
    /** Leaves the finished game behind and goes back to its settings. */
    changeSettings: () => {
      setMatch(null)
      setScreen({ name: 'setup', step: 'players' })
    },
  }
}

export type WhoAmI = ReturnType<typeof useWhoAmI>
