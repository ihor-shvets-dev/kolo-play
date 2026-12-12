import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlayers } from '../../components/PlayerList/usePlayers'
import {
  deal,
  MAX_PLAYERS,
  MIN_PLAYERS,
  normalizeSettings,
  type Deal,
  type SpySettings,
} from '../../games/spy/spy'
import { loadSpySettings, saveSpySettings } from '../../games/spy/storage'
import { DealScreen } from './DealScreen'
import { DoneScreen } from './DoneScreen'
import { SetupScreen } from './SetupScreen'
import { checkPlayers, resolveNames, type PlayersError } from '../../players/players'

type Screen = { name: 'setup' } | { name: 'deal'; deal: Deal } | { name: 'done'; deal: Deal }

/**
 * Spy: set up, pass the phone so each player sees their card, then play out
 * loud. Players come from the shared list, so cards are dealt by name. The
 * deal lives only in memory so a reload can't reveal anyone's card.
 */
export function SpyPage() {
  const { t } = useTranslation()
  const [saved, setSettings] = useState(loadSpySettings)
  const [screen, setScreen] = useState<Screen>({ name: 'setup' })
  const [error, setError] = useState<PlayersError | null>(null)
  const roster = usePlayers(MIN_PLAYERS)
  const names = resolveNames(roster.names, (number) => t('players.placeholder', { number }))
  // The player count always follows the shared list.
  const settings = normalizeSettings({ ...saved, players: names.length })

  useEffect(() => saveSpySettings(saved), [saved])

  const startDeal = () => {
    const playersError = checkPlayers(names, MAX_PLAYERS)
    setError(playersError)
    const dealt = playersError ? null : deal(settings)
    if (dealt) setScreen({ name: 'deal', deal: dealt })
  }
  const toSetup = () => setScreen({ name: 'setup' })
  const update = (next: SpySettings) => setSettings(normalizeSettings(next))

  switch (screen.name) {
    case 'deal':
      return (
        <DealScreen
          deal={screen.deal}
          names={names}
          onDone={() => setScreen({ name: 'done', deal: screen.deal })}
          onExit={toSetup}
        />
      )
    case 'done':
      return (
        <DoneScreen deal={screen.deal} names={names} onAgain={startDeal} onSettings={toSetup} />
      )
    default:
      return (
        <SetupScreen
          settings={settings}
          error={error}
          onChange={update}
          onEditPlayers={() => setError(null)}
          onStart={startDeal}
        />
      )
  }
}
