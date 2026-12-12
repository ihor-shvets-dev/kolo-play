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
  checkNames,
  checkSetup,
  endEarly,
  rematch,
  resolveNames,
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
} from '../../games/whos-first/whosFirst'
import { DEFAULT_LANGUAGE, isSupportedLanguage } from '../../i18n/language'

/** Connects the pure Who's First rules to React state, the UI language and local storage. */
export function useWhosFirst() {
  const { t, i18n } = useTranslation()
  const language = isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE
  const alphabet = ALPHABETS[language]
  const [saved, setSaved] = useState<Saved>(loadWhosFirst)

  useEffect(() => saveWhosFirst(saved), [saved])

  const names = () =>
    resolveNames(saved.settings.playerNames, (number) =>
      t('whosFirst.players.placeholder', { number }),
    )
  const updateGame = (update: (game: Game) => Game) =>
    setSaved((current) => (current.game ? { ...current, game: update(current.game) } : current))

  return {
    ...saved,
    alphabet,
    categoryNames: CATEGORY_NAMES[language],
    goTo: (step: SetupStep) => setSaved((current) => ({ ...current, step })),
    updateSettings: (patch: Partial<Settings>) =>
      setSaved((current) => ({ ...current, settings: { ...current.settings, ...patch } })),
    checkNames: (): SetupError | null => checkNames(names()),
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
    /** Back to the player list, keeping the names that were played with. */
    newGame: () =>
      setSaved((current) => ({
        settings: {
          ...current.settings,
          playerNames:
            current.game?.players.map((player) => player.name) ?? current.settings.playerNames,
        },
        step: 'players',
        game: null,
      })),
  }
}

export type WhosFirst = ReturnType<typeof useWhosFirst>
