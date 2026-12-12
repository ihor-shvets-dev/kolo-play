import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { loadWhoAmI, saveWhoAmI } from '../../games/who-am-i/storage'
import {
  addResult,
  checkSetup,
  dealDeck,
  fastResult,
  markUsed,
  nextGuesser,
  replaceLastResult,
  toggleAnswer,
  wordPool,
  type Answer,
  type Mode,
  type SetupError,
  type Settings,
} from '../../games/who-am-i/whoAmI'
import { WORDS } from '../../games/who-am-i/words'
import { DEFAULT_LANGUAGE, isSupportedLanguage } from '../../i18n/language'
import { usePlayers } from '../../components/PlayerList/usePlayers'
import { checkPlayers, MAX_PLAYERS, resolveNames, type PlayersError } from '../../players/players'

const MIN_PLAYERS = 2

export type Screen =
  | { name: 'home' }
  | { name: 'setup'; mode: Mode; error: SetupError | PlayersError | null }
  | { name: 'stage'; mode: Mode; deck: string[] }
  | { name: 'fastResult'; answers: Answer[] }
  | { name: 'yesNoResult'; word: string; guessed: boolean; ms: number }
  | { name: 'results' }

/** Connects the pure «Хто я?» rules to React state, the UI language and local storage. */
export function useWhoAmI() {
  const { t, i18n } = useTranslation()
  const language = isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE
  const lists = WORDS[language]
  const [saved] = useState(loadWhoAmI)
  const [settings, setSettings] = useState(saved.settings)
  const [board, setBoard] = useState(saved.board)
  const [used, setUsed] = useState(saved.used)
  const [screen, setScreen] = useState<Screen>({ name: 'home' })
  const roster = usePlayers(MIN_PLAYERS)
  const names = resolveNames(roster.names, (number) => t('players.placeholder', { number }))
  /** Who guesses next: the saved choice while it is still on the list, else the first player. */
  const guesser = names.includes(settings.name) ? settings.name : (names[0] ?? '')

  useEffect(() => saveWhoAmI({ settings, board, used }), [settings, board, used])

  const openSetup = (mode: Mode) => setScreen({ name: 'setup', mode, error: null })

  const start = (mode: Mode) => {
    const error = checkPlayers(names, MAX_PLAYERS) ?? checkSetup(settings, lists)
    if (error) {
      setScreen({ name: 'setup', mode, error })
      return
    }
    setSettings({ ...settings, name: guesser })
    setScreen({ name: 'stage', mode, deck: dealDeck(wordPool(settings, lists), used) })
  }

  const finishFast = useCallback(
    (answers: Answer[]) => {
      setUsed((words) =>
        markUsed(
          words,
          answers.map((answer) => answer.word),
        ),
      )
      setBoard((results) => addResult(results, fastResult(settings, answers)))
      setScreen({ name: 'fastResult', answers })
    },
    [settings],
  )

  const finishYesNo = useCallback(
    (word: string, guessed: boolean, ms: number) => {
      setUsed((words) => markUsed(words, [word]))
      setBoard((results) =>
        addResult(results, { mode: 'yesNo', name: settings.name, word, guessed, ms }),
      )
      setScreen({ name: 'yesNoResult', word, guessed, ms })
    },
    [settings],
  )

  /** After a round the phone goes to the next player. */
  const passOn = () =>
    setSettings((current) => ({ ...current, name: nextGuesser(names, current.name) }))

  /** Fixes one answer after a fast round, and the score saved for it. */
  const fixAnswer = (index: number) => {
    if (screen.name !== 'fastResult') return
    const answers = toggleAnswer(screen.answers, index)
    setScreen({ ...screen, answers })
    setBoard((results) => replaceLastResult(results, fastResult(settings, answers)))
  }

  return {
    settings,
    names,
    guesser,
    board,
    screen,
    lists,
    update: (next: Settings) => setSettings(next),
    clearBoard: () => setBoard([]),
    home: () => setScreen({ name: 'home' }),
    pickGuesser: (name: string) => setSettings({ ...settings, name }),
    showResults: () => setScreen({ name: 'results' }),
    newGame: () => {
      setBoard([])
      setScreen({ name: 'home' })
    },
    /** Leaves a round's result: the next player is up, in a new round or on the menu. */
    nextRound: (mode: Mode) => {
      passOn()
      openSetup(mode)
    },
    menuAfterRound: () => {
      passOn()
      setScreen({ name: 'home' })
    },
    openSetup,
    start,
    finishFast,
    finishYesNo,
    fixAnswer,
  }
}

export type WhoAmI = ReturnType<typeof useWhoAmI>
