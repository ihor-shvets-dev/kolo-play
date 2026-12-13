import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ALPHABETS } from '@shared/games/whos-first/alphabets'
import { CATEGORY_NAMES } from '@shared/games/whos-first/categories'
import {
  loadWhosFirst,
  saveWhosFirst,
  type Saved,
  type SetupStep,
} from '@shared/games/whos-first/storage'
import {
  award,
  checkSetup,
  endEarly,
  MAX_PLAYERS,
  MIN_PLAYERS,
  rematch,
  resume,
  reveal,
  skip,
  startGame,
  swapCategory,
  swapLetter,
  undo,
  type Game,
  type SetupError,
  type Settings,
} from '@shared/games/whos-first/whosFirst'
import { checkPlayers, resolveNames } from '@shared/players/players'
import { useLanguage } from '@/i18n/useLanguage'
import { usePlayers } from '@/players/usePlayers'

/** Connects the shared Who's First rules to React state, the UI language and storage. */
export function useWhosFirst() {
  const { t } = useTranslation()
  const language = useLanguage()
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
    reveal: () => updateGame(reveal),
    swapLetter: () => updateGame((game) => swapLetter(game, alphabet)),
    swapCategory: () => updateGame((game) => swapCategory(game)),
    skip: () => updateGame((game) => skip(game, alphabet)),
    award: (player: number) => updateGame((game) => award(game, player, alphabet)),
    undo: () => updateGame(undo),
    endEarly: () => updateGame(endEarly),
    resume: () => updateGame(resume),
    rematch: () => updateGame((game) => rematch(game, alphabet)),
    /** Back to the player list. */
    newGame: () => setSaved((current) => ({ ...current, step: 'players', game: null })),
  }
}

export type WhosFirst = ReturnType<typeof useWhosFirst>
