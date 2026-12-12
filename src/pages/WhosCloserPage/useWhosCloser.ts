import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  loadWhosCloser,
  saveWhosCloser,
  type Saved,
  type SetupStep,
} from '../../games/whos-closer/storage'
import {
  checkSetup,
  MAX_PLAYERS,
  MIN_PLAYERS,
  endGame,
  judge,
  nextRound,
  playAgain,
  setOwnQuestion,
  startGame,
  submitAnswer,
  swapQuestion,
  type Direction,
  type Game,
  type SetupError,
  type Settings,
} from '../../games/whos-closer/whosCloser'
import { usePlayers } from '../../components/PlayerList/usePlayers'
import { checkPlayers, resolveNames } from '../../players/players'

/** Connects the pure Who's Closer rules to React state and local storage. */
export function useWhosCloser() {
  const { t } = useTranslation()
  const [saved, setSaved] = useState<Saved>(loadWhosCloser)
  const { settings, game } = saved
  const players = usePlayers(MIN_PLAYERS)

  useEffect(() => saveWhosCloser(saved), [saved])

  /** Who plays: two teams in "more or less", the shared player list otherwise. */
  const names = () =>
    settings.mode === 'moreLess'
      ? resolveNames(settings.teamNames, (number) => t('whosCloser.teams.placeholder', { number }))
      : resolveNames(players.names, (number) => t('players.placeholder', { number }))
  const updateGame = (update: (current: Game) => Game) =>
    setSaved((current) => (current.game ? { ...current, game: update(current.game) } : current))

  return {
    settings,
    step: saved.step,
    game,
    updateSettings: (patch: Partial<Settings>) =>
      setSaved((current) => ({ ...current, settings: { ...current.settings, ...patch } })),
    goTo: (step: SetupStep) => setSaved((current) => ({ ...current, step })),
    checkNames: (): SetupError | null => checkPlayers(names(), MAX_PLAYERS),
    start: (): SetupError | null => {
      const resolved = names()
      const error = checkSetup(settings, resolved)
      if (error) return error
      setSaved((current) => ({ ...current, game: startGame(current.settings, resolved) }))
      return null
    },
    swapQuestion: () => updateGame((current) => swapQuestion(current)),
    setOwnQuestion: (text: string, answer: number) =>
      updateGame((current) => setOwnQuestion(current, text, answer)),
    submitAnswer: (value: number | null) => updateGame((current) => submitAnswer(current, value)),
    judge: (direction: Direction) => updateGame((current) => judge(current, direction)),
    nextRound: () => updateGame((current) => nextRound(current)),
    endGame: () => updateGame(endGame),
    playAgain: () => updateGame((current) => playAgain(current)),
    /** Leaves the game for the setup screens. */
    backToSetup: () => setSaved((current) => ({ ...current, step: 'home', game: null })),
  }
}

export type WhosCloser = ReturnType<typeof useWhosCloser>
