import { FastResultScreen, TurnScreen, WinnerScreen, YesNoResultScreen } from './ResultScreens'
import { HomeScreen, SetupScreen } from './SetupScreens'
import { StageScreen } from './StageScreen'
import { useWhoAmI } from './useWhoAmI'

/**
 * «Хто я?»: pick a mode, set up the game in three steps, then players take
 * turns guessing until someone reaches the target.
 */
export function WhoAmIScreen() {
  const game = useWhoAmI()
  const { view, match } = game

  if (view.name === 'setup') return <SetupScreen game={game} step={view.step} />
  if (!match || view.name === 'home') return <HomeScreen game={game} />

  switch (view.name) {
    case 'stage':
      return (
        <StageScreen
          mode={match.mode}
          deck={view.deck}
          duration={game.settings.duration}
          onFinishFast={game.finishFast}
          onFinishYesNo={game.finishYesNo}
          onQuit={game.resume}
        />
      )
    case 'fastResult':
      return <FastResultScreen game={game} match={match} answers={view.answers} />
    case 'yesNoResult':
      return (
        <YesNoResultScreen
          game={game}
          match={match}
          word={view.word}
          guessed={view.guessed}
          ms={view.ms}
        />
      )
    case 'results':
      return <WinnerScreen game={game} match={match} />
    default:
      return <TurnScreen game={game} match={match} />
  }
}
