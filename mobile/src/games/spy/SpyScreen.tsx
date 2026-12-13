import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { loadSpySettings, saveSpySettings } from '@shared/games/spy/storage'
import {
  deal,
  MAX_PLAYERS,
  MIN_PLAYERS,
  normalizeSettings,
  type Deal,
  type SpySettings,
} from '@shared/games/spy/spy'
import { checkPlayers, resolveNames, type PlayersError } from '@shared/players/players'
import { usePlayers } from '@/players/usePlayers'
import { DealScreen } from './DealScreen'
import { DoneScreen } from './DoneScreen'
import { SetupScreen, type SetupStep } from './SetupScreen'

type View = { name: 'setup' } | { name: 'deal'; deal: Deal } | { name: 'done'; deal: Deal }

/**
 * Spy: set up, pass the phone so each player sees their card, then play out
 * loud. The deal lives only in memory, so reopening the app can't reveal a card.
 */
export function SpyScreen() {
  const { t } = useTranslation()
  const [saved, setSettings] = useState(loadSpySettings)
  const [view, setView] = useState<View>({ name: 'setup' })
  const [error, setError] = useState<PlayersError | null>(null)
  const [step, setStep] = useState<SetupStep>('intro')
  const roster = usePlayers(MIN_PLAYERS)
  const names = resolveNames(roster.names, (number) => t('players.placeholder', { number }))
  // The player count always follows the shared list.
  const settings = normalizeSettings({ ...saved, players: names.length })

  useEffect(() => saveSpySettings(saved), [saved])

  const startDeal = () => {
    const playersError = checkPlayers(names, MAX_PLAYERS)
    setError(playersError)
    if (playersError) return setStep('players')
    const dealt = deal(settings)
    if (dealt) setView({ name: 'deal', deal: dealt })
  }
  const goToStep = (next: SetupStep) => {
    const playersError = next === 'settings' ? checkPlayers(names, MAX_PLAYERS) : null
    setError(playersError)
    if (!playersError) setStep(next)
  }
  const toSetup = () => {
    setStep('settings')
    setView({ name: 'setup' })
  }

  switch (view.name) {
    case 'deal':
      return (
        <DealScreen
          deal={view.deal}
          names={names}
          onDone={() => setView({ name: 'done', deal: view.deal })}
          onExit={toSetup}
        />
      )
    case 'done':
      return <DoneScreen deal={view.deal} names={names} onAgain={startDeal} onSettings={toSetup} />
    default:
      return (
        <SetupScreen
          step={step}
          onStep={goToStep}
          settings={settings}
          error={error}
          onChange={(next: SpySettings) => setSettings(normalizeSettings(next))}
          onEditPlayers={() => setError(null)}
          onStart={startDeal}
        />
      )
  }
}
