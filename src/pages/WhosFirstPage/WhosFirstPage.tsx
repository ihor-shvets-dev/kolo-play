import { EndScreen } from './EndScreen'
import { GameScreen } from './GameScreen'
import { SetupScreen } from './SetupScreen'
import { useWhosFirst } from './useWhosFirst'

/** Who's First: set up players, then race to name words until someone reaches the target. */
export function WhosFirstPage() {
  const whosFirst = useWhosFirst()
  const { game } = whosFirst

  if (!game) return <SetupScreen whosFirst={whosFirst} />
  if (game.over) return <EndScreen game={game} whosFirst={whosFirst} />
  return <GameScreen game={game} whosFirst={whosFirst} />
}
