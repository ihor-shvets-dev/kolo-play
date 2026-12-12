import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { loadWhoAmI, saveWhoAmI } from '../../games/who-am-i/storage'
import {
  addResult,
  checkSetup,
  dealDeck,
  fastResult,
  markUsed,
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

export type Screen =
  | { name: 'home' }
  | { name: 'setup'; mode: Mode; error: SetupError | null }
  | { name: 'stage'; mode: Mode; deck: string[] }
  | { name: 'fastResult'; answers: Answer[] }
  | { name: 'yesNoResult'; word: string; guessed: boolean; ms: number }

/** Connects the pure «Хто я?» rules to React state, the UI language and local storage. */
export function useWhoAmI() {
  const { i18n } = useTranslation()
  const language = isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE
  const lists = WORDS[language]
  const [saved] = useState(loadWhoAmI)
  const [settings, setSettings] = useState(saved.settings)
  const [board, setBoard] = useState(saved.board)
  const [used, setUsed] = useState(saved.used)
  const [screen, setScreen] = useState<Screen>({ name: 'home' })

  useEffect(() => saveWhoAmI({ settings, board, used }), [settings, board, used])

  const openSetup = (mode: Mode) => setScreen({ name: 'setup', mode, error: null })

  const start = (mode: Mode) => {
    const error = checkSetup(settings, lists)
    if (error) {
      setScreen({ name: 'setup', mode, error })
      return
    }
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

  /** Fixes one answer after a fast round, and the score saved for it. */
  const fixAnswer = (index: number) => {
    if (screen.name !== 'fastResult') return
    const answers = toggleAnswer(screen.answers, index)
    setScreen({ ...screen, answers })
    setBoard((results) => replaceLastResult(results, fastResult(settings, answers)))
  }

  return {
    settings,
    board,
    screen,
    lists,
    update: (next: Settings) => setSettings(next),
    clearBoard: () => setBoard([]),
    home: () => setScreen({ name: 'home' }),
    openSetup,
    start,
    finishFast,
    finishYesNo,
    fixAnswer,
  }
}

export type WhoAmI = ReturnType<typeof useWhoAmI>
