import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlayers } from '../../components/PlayerList/usePlayers'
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
} from '../../games/crocodile/crocodile'
import { loadCrocodile, saveCrocodile } from '../../games/crocodile/storage'
import { WORDS } from '../../games/crocodile/words'
import { DEFAULT_LANGUAGE, isSupportedLanguage } from '../../i18n/language'
import { checkPlayers, MAX_PLAYERS, resolveNames, type PlayersError } from '../../players/players'

/** Connects the pure Crocodile rules to React state, the UI language and local storage. */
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
