import { useEffect, useState, type CSSProperties } from 'react'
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
import { sounds } from '../../feedback/sounds'
import { useRoster } from '../../components/PlayerList/usePlayers'
import { checkPlayers, resolveNames } from '../../players/players'
import { colorToken, teamLineups } from '../../players/roster'

/** Connects the pure Who's Closer rules to React state and local storage. */
export function useWhosCloser() {
  const { t } = useTranslation()
  const [saved, setSaved] = useState<Saved>(loadWhosCloser)
  const { settings, game } = saved
  const roster = useRoster(MIN_PLAYERS)
  const isTeams = (game?.mode ?? settings.mode) === 'moreLess'

  useEffect(() => saveWhosCloser(saved), [saved])

  /** Who plays: the two saved teams in "more or less", the shared player list otherwise. */
  const names = () =>
    isTeams
      ? teamLineups(
          roster,
          (number) => t('teams.placeholder', { number }),
          (number) => t('players.placeholder', { number }),
        ).map((team) => team.name)
      : resolveNames(
          roster.players.map((player) => player.name),
          (number) => t('players.placeholder', { number }),
        )
  const updateGame = (update: (current: Game) => Game) =>
    setSaved((current) => (current.game ? { ...current, game: update(current.game) } : current))

  /** Moves the round on, with a sound once its points are handed out. */
  const play = (next: Game) => {
    if (next.phase === 'reveal') sounds.point()
    updateGame(() => next)
  }

  // Teams wear their own colours: the two seats take them over while a team game is on.
  const seatColors = isTeams
    ? (Object.fromEntries(
        roster.teams.map((team, index) => [`--seat-${index + 1}`, colorToken(team.color)]),
      ) as CSSProperties)
    : undefined

  return {
    settings,
    step: saved.step,
    game,
    roster,
    seatColors,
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
    submitAnswer: (value: number | null) => game && play(submitAnswer(game, value)),
    judge: (direction: Direction) => game && play(judge(game, direction)),
    nextRound: () => updateGame((current) => nextRound(current)),
    endGame: () => updateGame(endGame),
    playAgain: () => updateGame((current) => playAgain(current)),
    /** Leaves the game for the setup screens. */
    backToSetup: () => setSaved((current) => ({ ...current, step: 'home', game: null })),
  }
}

export type WhosCloser = ReturnType<typeof useWhosCloser>
