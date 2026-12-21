import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlayers } from '../../components/PlayerList/usePlayers'
import {
  allDealt,
  deal,
  MAX_PLAYERS,
  MIN_PLAYERS,
  normalizeSettings,
  startRound,
  type Round,
  type SpySettings,
} from '../../games/spy/spy'
import {
  loadSpyRound,
  loadSpySettings,
  saveSpyRound,
  saveSpySettings,
} from '../../games/spy/storage'
import { DealScreen } from './DealScreen'
import { DoneScreen } from './DoneScreen'
import { SetupScreen, type SetupStep } from './SetupScreen'
import { checkPlayers, resolveNames, type PlayersError } from '../../players/players'

/**
 * Spy: set up, pass the phone so each player sees their card, then play out
 * loud. Players come from the shared list, so cards are dealt by name.
 */
export function SpyPage() {
  const { t } = useTranslation()
  const [saved, setSettings] = useState(loadSpySettings)
  const [round, setRound] = useState<Round | null>(loadSpyRound)
  const [error, setError] = useState<PlayersError | null>(null)
  const [step, setStep] = useState<SetupStep>('intro')
  const roster = usePlayers(MIN_PLAYERS)
  const names = resolveNames(roster.names, (number) => t('players.placeholder', { number }))
  // The player count always follows the shared list.
  const settings = normalizeSettings({ ...saved, players: names.length })

  useEffect(() => saveSpySettings(saved), [saved])
  useEffect(() => saveSpyRound(round), [round])

  const startDeal = () => {
    const playersError = checkPlayers(names, MAX_PLAYERS)
    setError(playersError)
    if (playersError) return setStep('players')
    const dealt = deal(settings)
    if (dealt) setRound(startRound(dealt, names))
  }
  const goToStep = (next: SetupStep) => {
    const playersError = next === 'settings' ? checkPlayers(names, MAX_PLAYERS) : null
    setError(playersError)
    if (!playersError) setStep(next)
  }
  /** Leaving a deal goes back to the settings; after a round, a new game starts from its first step. */
  const toSetup = (to: SetupStep = 'settings') => {
    setStep(to)
    setRound(null)
  }
  const update = (next: SpySettings) => setSettings(normalizeSettings(next))

  if (round && allDealt(round)) {
    return (
      <DoneScreen
        round={round}
        onReveal={() => setRound({ ...round, revealed: true })}
        onAgain={startDeal}
        onSettings={() => toSetup('players')}
      />
    )
  }
  if (round) {
    return (
      <DealScreen
        round={round}
        onSeen={() => setRound({ ...round, seen: round.seen + 1 })}
        onExit={() => toSetup()}
      />
    )
  }
  return (
    <SetupScreen
      step={step}
      onStep={goToStep}
      settings={settings}
      error={error}
      onChange={update}
      onEditPlayers={() => setError(null)}
      onStart={startDeal}
    />
  )
}
