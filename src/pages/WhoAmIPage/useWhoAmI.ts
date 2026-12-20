import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { loadWhoAmI, saveWhoAmI } from '../../games/who-am-i/storage'
import {
  addTurn,
  checkSetup,
  dealDeck,
  fastTurn,
  finishedLap,
  isOver,
  markUsed,
  rematch,
  replaceLastTurn,
  startMatch,
  toggleAnswer,
  wordPool,
  type Answer,
  type Match,
  type Mode,
  type SetupError,
  type Settings,
} from '../../games/who-am-i/whoAmI'
import { WORDS } from '../../games/who-am-i/words'
import { DEFAULT_LANGUAGE, isSupportedLanguage } from '../../i18n/language'
import { usePlayers } from '../../components/PlayerList/usePlayers'
import { checkPlayers, MAX_PLAYERS, resolveNames, type PlayersError } from '../../players/players'

export const MIN_PLAYERS = 2

/** Setup runs in two steps: players, then the settings with the categories. */
export type SetupStep = 'players' | 'settings'

export type Screen =
  | { name: 'home' }
  | { name: 'setup'; step: SetupStep }
  | { name: 'turn' }
  | { name: 'stage'; deck: string[] }
  | { name: 'fastResult'; answers: Answer[] }
  | { name: 'yesNoResult'; word: string; guessed: boolean; ms: number }
  | { name: 'round' }
  | { name: 'results' }

/** How a yes-or-no turn ended: its word, and any words the others swapped away first. */
export interface YesNoResult {
  word: string
  guessed: boolean
  ms: number
  skipped: string[]
}

/** Connects the pure «Хто я?» rules to React state, the UI language and local storage. */
export function useWhoAmI() {
  const { t, i18n } = useTranslation()
  const language = isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE
  const lists = WORDS[language]
  const [saved] = useState(loadWhoAmI)
  const [settings, setSettings] = useState(saved.settings)
  const [match, setMatch] = useState<Match | null>(saved.match)
  const [used, setUsed] = useState(saved.used)
  const [screen, setScreen] = useState<Screen>({ name: 'home' })
  const roster = usePlayers(MIN_PLAYERS)
  const names = resolveNames(roster.names, (number) => t('players.placeholder', { number }))

  useEffect(() => saveWhoAmI({ settings, match, used }), [settings, match, used])

  const openSetup = (step: SetupStep) => setScreen({ name: 'setup', step })

  /** Checks one setup step before moving on. */
  const checkStep = (step: SetupStep): SetupError | PlayersError | null =>
    step === 'players' ? checkPlayers(names, MAX_PLAYERS) : checkSetup(settings, lists)

  const start = () => {
    setMatch(
      startMatch(names, settings.mode, settings.targets[settings.mode], settings.shuffleOrder),
    )
    setScreen({ name: 'turn' })
  }

  /** The guesser is ready: deal fresh words and hand the phone to the others. */
  const beginTurn = () =>
    setScreen({ name: 'stage', deck: dealDeck(wordPool(settings, lists), used) })

  const finishFast = useCallback(
    (answers: Answer[]) => {
      setUsed((words) =>
        markUsed(
          words,
          answers.map((answer) => answer.word),
        ),
      )
      setMatch((current) => current && addTurn(current, fastTurn(answers, settings.duration)))
      setScreen({ name: 'fastResult', answers })
    },
    [settings.duration],
  )

  const finishYesNo = useCallback(({ word, guessed, ms, skipped }: YesNoResult) => {
    setUsed((words) => markUsed(words, [...skipped, word]))
    setMatch(
      (current) => current && addTurn(current, { guessed: guessed ? 1 : 0, ms, words: [word] }),
    )
    setScreen({ name: 'yesNoResult', word, guessed, ms })
  }, [])

  /** Fixes one answer after a timed turn, and the score saved for it. */
  const fixAnswer = (index: number) => {
    if (screen.name !== 'fastResult' || !match) return
    const answers = toggleAnswer(screen.answers, index)
    setScreen({ ...screen, answers })
    setMatch(replaceLastTurn(match, fastTurn(answers, settings.duration)))
  }

  return {
    settings,
    match,
    names,
    screen,
    lists,
    update: (next: Settings) => setSettings(next),
    pickMode: (mode: Mode) => setSettings({ ...settings, mode }),
    home: () => setScreen({ name: 'home' }),
    openSetup,
    checkStep,
    start,
    beginTurn,
    finishFast,
    finishYesNo,
    fixAnswer,
    /** After a turn's result: the round's results once everyone has guessed, else the next guesser. */
    next: () => setScreen(match && finishedLap(match) ? { name: 'round' } : { name: 'turn' }),
    /** After the round's results: the next round, or the winner once the game is over. */
    nextRound: () => setScreen(match && isOver(match) ? { name: 'results' } : { name: 'turn' }),
    resume: () => setScreen({ name: 'turn' }),
    quitTurn: () => setScreen({ name: 'turn' }),
    endGame: () => setScreen({ name: 'results' }),
    playAgain: () => {
      setMatch((current) => current && rematch(current))
      setScreen({ name: 'turn' })
    },
    /** Leaves the finished game behind and goes back to the menu. */
    closeGame: () => {
      setMatch(null)
      setScreen({ name: 'home' })
    },
  }
}

export type WhoAmI = ReturnType<typeof useWhoAmI>
