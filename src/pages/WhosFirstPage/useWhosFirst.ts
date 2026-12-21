import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ALPHABETS } from '../../games/whos-first/alphabets'
import { CATEGORY_NAMES } from '../../games/whos-first/categories'
import {
  loadWhosFirst,
  saveWhosFirst,
  type Saved,
  type SetupStep,
} from '../../games/whos-first/storage'
import {
  award,
  checkSetup,
  MAX_PLAYERS,
  MIN_PLAYERS,
  endEarly,
  rematch,
  reveal,
  skip,
  startGame,
  swapCategory,
  swapLetter,
  type Game,
  type SetupError,
  type Settings,
} from '../../games/whos-first/whosFirst'
import { sounds } from '../../feedback/sounds'
import { DEFAULT_LANGUAGE, isSupportedLanguage } from '../../i18n/language'
import { usePlayers } from '../../components/PlayerList/usePlayers'
import { checkPlayers, resolveNames } from '../../players/players'

/** Connects the pure Who's First rules to React state, the UI language and local storage. */
export function useWhosFirst() {
  const { t, i18n } = useTranslation()
  const language = isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE
  const alphabet = ALPHABETS[language]
  const [saved, setSaved] = useState<Saved>(loadWhosFirst)
  const players = usePlayers(MIN_PLAYERS)

  useEffect(() => saveWhosFirst(saved), [saved])

  const names = () => resolveNames(players.names, (number) => t('players.placeholder', { number }))
  const updateGame = (update: (game: Game) => Game) =>
    setSaved((current) => (current.game ? { ...current, game: update(current.game) } : current))

  return {
    ...saved,
    alphabet,
    categoryNames: CATEGORY_NAMES[language],
    goTo: (step: SetupStep) => setSaved((current) => ({ ...current, step })),
    updateSettings: (patch: Partial<Settings>) =>
      setSaved((current) => ({ ...current, settings: { ...current.settings, ...patch } })),
    checkNames: (): SetupError | null => checkPlayers(names(), MAX_PLAYERS),
    start: (): SetupError | null => {
      const resolved = names()
      const error = checkSetup(saved.settings, resolved)
      if (error) return error
      setSaved((current) => ({ ...current, game: startGame(current.settings, resolved, alphabet) }))
      return null
    },
    reveal: () => {
      sounds.flip()
      updateGame(reveal)
    },
    swapLetter: () => updateGame((game) => swapLetter(game, alphabet)),
    swapCategory: () => updateGame((game) => swapCategory(game)),
    skip: () => updateGame((game) => skip(game, alphabet)),
    award: (player: number) => {
      sounds.point()
      updateGame((game) => award(game, player, alphabet))
    },
    endEarly: () => updateGame(endEarly),
    rematch: () => updateGame((game) => rematch(game, alphabet)),
    /** Back to the player list. */
    newGame: () => setSaved((current) => ({ ...current, step: 'players', game: null })),
  }
}

export type WhosFirst = ReturnType<typeof useWhosFirst>
