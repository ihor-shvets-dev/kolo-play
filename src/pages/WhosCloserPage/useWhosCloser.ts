import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  loadWhosCloser,
  saveWhosCloser,
  type Saved,
  type SetupStep,
} from '../../games/whos-closer/storage'
import {
  checkNames,
  checkSetup,
  endGame,
  judge,
  nextRound,
  playAgain,
  resolveNames,
  setOwnQuestion,
  startGame,
  submitAnswer,
  swapQuestion,
  type Direction,
  type Game,
  type SetupError,
  type Settings,
} from '../../games/whos-closer/whosCloser'

/** Connects the pure Who's Closer rules to React state and local storage. */
export function useWhosCloser() {
  const { t } = useTranslation()
  const [saved, setSaved] = useState<Saved>(loadWhosCloser)
  const { settings, game } = saved

  useEffect(() => saveWhosCloser(saved), [saved])

  const names = () =>
    resolveNames(settings, (index) =>
      t(
        settings.mode === 'moreLess'
          ? 'whosCloser.teams.placeholder'
          : 'whosCloser.players.placeholder',
        {
          number: index + 1,
        },
      ),
    )
  const updateGame = (update: (current: Game) => Game) =>
    setSaved((current) => (current.game ? { ...current, game: update(current.game) } : current))

  return {
    settings,
    step: saved.step,
    game,
    updateSettings: (patch: Partial<Settings>) =>
      setSaved((current) => ({ ...current, settings: { ...current.settings, ...patch } })),
    goTo: (step: SetupStep) => setSaved((current) => ({ ...current, step })),
    checkNames: (): SetupError | null => checkNames(names()),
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
    /** Leaves the game for the setup screens, keeping the names that were played with. */
    backToSetup: () =>
      setSaved((current) => {
        const playedNames = current.game?.players.map((player) => player.name) ?? []
        const next = { ...current.settings }
        if (next.mode === 'moreLess') {
          next.teamNames = [playedNames[0] ?? '', playedNames[1] ?? '']
        } else if (playedNames.length > 0) {
          next.playerNames = playedNames
        }
        return { settings: next, step: 'home', game: null }
      }),
  }
}

export type WhosCloser = ReturnType<typeof useWhosCloser>
