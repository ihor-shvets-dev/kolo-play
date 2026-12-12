import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  changePlayers,
  chooseLevel,
  endGame,
  markGuessed,
  MIN_PLAYERS,
  playAgain,
  reveal,
  skip,
  startGame,
  type Level,
} from '@shared/games/crocodile/crocodile'
import { loadCrocodile, saveCrocodile } from '@shared/games/crocodile/storage'
import { WORDS } from '@shared/games/crocodile/words'
import { DEFAULT_LANGUAGE, isSupportedLanguage } from '@shared/i18n/language'
import { checkPlayers, MAX_PLAYERS, resolveNames, type PlayersError } from '@shared/players/players'
import { usePlayers } from '@/players/usePlayers'

/**
 * Connects the shared Crocodile rules to React state, the UI language and
 * storage. The rules, word lists and save format are the web app's own files.
 */
export function useCrocodile() {
  const { t, i18n } = useTranslation()
  const language = isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE
  const words = WORDS[language]
  const [state, setState] = useState(loadCrocodile)
  const players = usePlayers(MIN_PLAYERS)

  useEffect(() => saveCrocodile(state), [state])

  return {
    state,
    start: (): PlayersError | null => {
      const names = resolveNames(players.names, (number) => t('players.placeholder', { number }))
      const error = checkPlayers(names, MAX_PLAYERS)
      if (!error) setState(startGame(state, names))
      return error
    },
    reveal: () => setState(reveal(state, words)),
    skip: () => setState(skip(state, words)),
    markGuessed: (guesser: number) => setState(markGuessed(state, guesser)),
    chooseLevel: (level: Level) => setState(chooseLevel(state, level, words)),
    endGame: () => setState(endGame(state)),
    playAgain: () => setState(playAgain(state)),
    changePlayers: () => setState(changePlayers(state)),
  }
}

export type Crocodile = ReturnType<typeof useCrocodile>
