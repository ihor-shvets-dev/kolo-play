import { HomeScreen } from './HomeScreen'
import { FastResultScreen, WinnerScreen, YesNoResultScreen } from './ResultScreens'
import { SetupScreen } from './SetupScreen'
import { StageScreen } from './StageScreen'
import { useWhoAmI } from './useWhoAmI'

/**
 * «Хто я?»: pick a mode, set up the round, then turn the phone towards the
 * other players. Ported from the original prototype.
 */
export function WhoAmIPage() {
  const game = useWhoAmI()
  const { screen } = game

  switch (screen.name) {
    case 'setup':
      return <SetupScreen game={game} mode={screen.mode} error={screen.error} />
    case 'stage':
      return (
        <StageScreen
          mode={screen.mode}
          deck={screen.deck}
          duration={game.settings.duration}
          onFinishFast={game.finishFast}
          onFinishYesNo={game.finishYesNo}
          onQuit={() => game.openSetup(screen.mode)}
        />
      )
    case 'fastResult':
      return <FastResultScreen game={game} answers={screen.answers} />
    case 'yesNoResult':
      return (
        <YesNoResultScreen game={game} word={screen.word} guessed={screen.guessed} ms={screen.ms} />
      )
    case 'results':
      return <WinnerScreen game={game} />
    default:
      return <HomeScreen game={game} />
  }
}
