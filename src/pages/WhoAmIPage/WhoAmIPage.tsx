import { HomeScreen } from './HomeScreen'
import { TurnResultScreen, WinnerScreen } from './ResultScreens'
import { RoundScreen } from './RoundScreen'
import { SetupScreen } from './SetupScreen'
import { TurnScreen } from './TurnScreen'
import { useWhoAmI } from './useWhoAmI'

/**
 * «Хто я?»: set up the game, then players take turns guessing the word on the card
 * until someone reaches the target.
 */
export function WhoAmIPage() {
  const game = useWhoAmI()
  const { screen, match } = game

  if (screen.name === 'setup') return <SetupScreen game={game} step={screen.step} />
  if (!match || screen.name === 'home') return <HomeScreen game={game} />

  switch (screen.name) {
    case 'turn':
      return <TurnScreen game={game} match={match} />
    case 'turnResult':
      return <TurnResultScreen game={game} match={match} />
    case 'round':
      return <RoundScreen game={game} match={match} />
    case 'results':
      return <WinnerScreen game={game} match={match} />
  }
}
