import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  chooseLevel,
  markGuessed,
  reset,
  reveal,
  skip,
  type Level,
} from '@shared/games/crocodile/crocodile'
import { loadCrocodile, saveCrocodile } from '@shared/games/crocodile/storage'
import { WORDS } from '@shared/games/crocodile/words'
import { DEFAULT_LANGUAGE, isSupportedLanguage } from '@shared/i18n/language'

/**
 * Connects the shared Crocodile rules to React state, the UI language and
 * storage. The rules, word lists and save format are the web app's own files.
 */
export function useCrocodile() {
  const { i18n } = useTranslation()
  const language = isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE
  const words = WORDS[language]
  const [state, setState] = useState(loadCrocodile)

  useEffect(() => saveCrocodile(state), [state])

  return {
    state,
    reveal: () => setState(reveal(state, words)),
    skip: () => setState(skip(state, words)),
    markGuessed: () => setState(markGuessed(state)),
    chooseLevel: (level: Level) => setState(chooseLevel(state, level, words)),
    reset: () => setState(reset(state)),
  }
}
