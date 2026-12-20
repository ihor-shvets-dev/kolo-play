import { HomeScreen } from './HomeScreen'
import { FastResultScreen, WinnerScreen, YesNoResultScreen } from './ResultScreens'
import { RoundScreen } from './RoundScreen'
import { SetupScreen } from './SetupScreen'
import { StageScreen } from './StageScreen'
import { TurnScreen } from './TurnScreen'
import { useWhoAmI } from './useWhoAmI'

/**
 * «Хто я?»: pick a mode, set up the game in three steps, then players take
 * turns guessing until someone reaches the target. Ported from the original
 * prototype.
 */
export function WhoAmIPage() {
  const game = useWhoAmI()
  const { screen, match } = game

  if (screen.name === 'setup') {
    return <SetupScreen game={game} step={screen.step} />
  }
  if (!match || screen.name === 'home') return <HomeScreen game={game} />

  switch (screen.name) {
    case 'stage':
      return (
        <StageScreen
          mode={match.mode}
          deck={screen.deck}
          duration={game.settings.duration}
          onFinishFast={game.finishFast}
          onFinishYesNo={game.finishYesNo}
          onQuit={game.quitTurn}
        />
      )
    case 'fastResult':
      return <FastResultScreen game={game} match={match} answers={screen.answers} />
    case 'yesNoResult':
      return (
        <YesNoResultScreen
          game={game}
          match={match}
          word={screen.word}
          guessed={screen.guessed}
          ms={screen.ms}
        />
      )
    case 'round':
      return <RoundScreen game={game} match={match} />
    case 'results':
      return <WinnerScreen game={game} match={match} />
    default:
      return <TurnScreen game={game} match={match} />
  }
}
