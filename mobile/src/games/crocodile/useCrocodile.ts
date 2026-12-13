import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  changePlayers,
  endGame,
  markGuessed,
  MIN_PLAYERS,
  playAgain,
  reveal,
  setDifficulty,
  setMode,
  skip,
  startGame,
  type Difficulty,
  type Mode,
} from '@shared/games/crocodile/crocodile'
import { loadCrocodile, saveCrocodile } from '@shared/games/crocodile/storage'
import { WORDS } from '@shared/games/crocodile/words'
import { levelOf } from '@shared/games/shared/difficulty'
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
  const names = () => resolveNames(players.names, (number) => t('players.placeholder', { number }))

  return {
    state,
    /** The level of the open word, which "mix" doesn't tell. */
    level: state.current === null ? null : levelOf(words, state.current),
    checkPlayers: (): PlayersError | null => checkPlayers(names(), MAX_PLAYERS),
    start: (): PlayersError | null => {
      const error = checkPlayers(names(), MAX_PLAYERS)
      if (!error) setState(startGame(state, names()))
      return error
    },
    reveal: () => setState(reveal(state, words)),
    skip: () => setState(skip(state, words)),
    markGuessed: (guesser: number) => setState(markGuessed(state, guesser)),
    setDifficulty: (difficulty: Difficulty) => setState(setDifficulty(state, difficulty)),
    setMode: (mode: Mode) => setState(setMode(state, mode)),
    endGame: () => setState(endGame(state)),
    playAgain: () => setState(playAgain(state)),
    changePlayers: () => setState(changePlayers(state)),
  }
}

export type Crocodile = ReturnType<typeof useCrocodile>
