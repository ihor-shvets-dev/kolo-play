import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { loadWhoAmI, saveWhoAmI } from '@shared/games/who-am-i/storage'
import {
  addTurn,
  checkSetup,
  dealDeck,
  fastTurn,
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
} from '@shared/games/who-am-i/whoAmI'
import { WORDS } from '@shared/games/who-am-i/words'
import { checkPlayers, MAX_PLAYERS, resolveNames, type PlayersError } from '@shared/players/players'
import { useLanguage } from '@/i18n/useLanguage'
import { usePlayers } from '@/players/usePlayers'

export const MIN_PLAYERS = 2

/** Setup runs in three steps: players, categories, then the target and timer. */
export type SetupStep = 'players' | 'topics' | 'rules'

export type View =
  | { name: 'home' }
  | { name: 'setup'; step: SetupStep }
  | { name: 'turn' }
  | { name: 'stage'; deck: string[] }
  | { name: 'fastResult'; answers: Answer[] }
  | { name: 'yesNoResult'; word: string; guessed: boolean; ms: number }
  | { name: 'results' }

/** Connects the shared «Хто я?» rules to React state, the UI language and storage. */
export function useWhoAmI() {
  const { t } = useTranslation()
  const lists = WORDS[useLanguage()]
  const [saved] = useState(loadWhoAmI)
  const [settings, setSettings] = useState(saved.settings)
  const [match, setMatch] = useState<Match | null>(saved.match)
  const [used, setUsed] = useState(saved.used)
  const [view, setView] = useState<View>({ name: 'home' })
  const roster = usePlayers(MIN_PLAYERS)
  const names = resolveNames(roster.names, (number) => t('players.placeholder', { number }))

  useEffect(() => saveWhoAmI({ settings, match, used }), [settings, match, used])

  const finishFast = useCallback(
    (answers: Answer[]) => {
      setUsed((words) =>
        markUsed(
          words,
          answers.map((answer) => answer.word),
        ),
      )
      setMatch((current) => current && addTurn(current, fastTurn(answers, settings.duration)))
      setView({ name: 'fastResult', answers })
    },
    [settings.duration],
  )

  const finishYesNo = useCallback((word: string, guessed: boolean, ms: number) => {
    setUsed((words) => markUsed(words, [word]))
    setMatch((current) => current && addTurn(current, { guessed: guessed ? 1 : 0, ms }))
    setView({ name: 'yesNoResult', word, guessed, ms })
  }, [])

  return {
    settings,
    match,
    view,
    update: (next: Settings) => setSettings(next),
    pickMode: (mode: Mode) => setSettings({ ...settings, mode }),
    home: () => setView({ name: 'home' }),
    openSetup: (step: SetupStep) => setView({ name: 'setup', step }),
    /** Checks one setup step before moving on. */
    checkStep: (step: SetupStep): SetupError | PlayersError | null =>
      step === 'players' ? checkPlayers(names, MAX_PLAYERS) : checkSetup(settings, lists),
    start: () => {
      setMatch(startMatch(names, settings.mode, settings.targets[settings.mode]))
      setView({ name: 'turn' })
    },
    /** The guesser is ready: deal fresh words and hand the phone to the others. */
    beginTurn: () => setView({ name: 'stage', deck: dealDeck(wordPool(settings, lists), used) }),
    finishFast,
    finishYesNo,
    /** Fixes one answer after a timed turn, and the score saved for it. */
    fixAnswer: (index: number) => {
      if (view.name !== 'fastResult' || !match) return
      const answers = toggleAnswer(view.answers, index)
      setView({ ...view, answers })
      setMatch(replaceLastTurn(match, fastTurn(answers, settings.duration)))
    },
    /** After a turn's result: the next guesser, or the winner once the game is over. */
    next: () => setView(match && isOver(match) ? { name: 'results' } : { name: 'turn' }),
    resume: () => setView({ name: 'turn' }),
    endGame: () => setView({ name: 'results' }),
    playAgain: () => {
      setMatch((current) => current && rematch(current))
      setView({ name: 'turn' })
    },
    /** Leaves the finished game behind and goes back to the menu. */
    closeGame: () => {
      setMatch(null)
      setView({ name: 'home' })
    },
  }
}

export type WhoAmI = ReturnType<typeof useWhoAmI>
