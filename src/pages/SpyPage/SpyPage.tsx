import { useEffect, useState } from 'react'
import { deal, normalizeSettings, type Deal, type SpySettings } from '../../games/spy/spy'
import { loadSpySettings, saveSpySettings } from '../../games/spy/storage'
import { DealScreen } from './DealScreen'
import { DoneScreen } from './DoneScreen'
import { SetupScreen } from './SetupScreen'

type Screen = { name: 'setup' } | { name: 'deal'; deal: Deal } | { name: 'done'; deal: Deal }

/**
 * Spy: set up, pass the phone so each player sees their card, then play out
 * loud. The deal lives only in memory so a reload can't reveal anyone's card.
 */
export function SpyPage() {
  const [settings, setSettings] = useState(loadSpySettings)
  const [screen, setScreen] = useState<Screen>({ name: 'setup' })

  useEffect(() => saveSpySettings(settings), [settings])

  const startDeal = () => {
    const dealt = deal(settings)
    if (dealt) setScreen({ name: 'deal', deal: dealt })
  }
  const toSetup = () => setScreen({ name: 'setup' })
  const update = (next: SpySettings) => setSettings(normalizeSettings(next))

  switch (screen.name) {
    case 'deal':
      return (
        <DealScreen
          deal={screen.deal}
          onDone={() => setScreen({ name: 'done', deal: screen.deal })}
          onExit={toSetup}
        />
      )
    case 'done':
      return <DoneScreen deal={screen.deal} onAgain={startDeal} onSettings={toSetup} />
    default:
      return <SetupScreen settings={settings} onChange={update} onStart={startDeal} />
  }
}
