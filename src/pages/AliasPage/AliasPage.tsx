import { EndScreen } from './EndScreen'
import { PlayScreen } from './PlayScreen'
import { ReadyScreen } from './ReadyScreen'
import { ReviewScreen } from './ReviewScreen'
import { SetupScreen } from './SetupScreen'
import { useAlias } from './useAlias'

/** Alias: set up teams, then each team explains words against the clock until one wins. */
export function AliasPage() {
  const alias = useAlias()
  const { game, round } = alias

  if (!game) return <SetupScreen alias={alias} />
  if (game.over) return <EndScreen game={game} alias={alias} />
  if (!round) return <ReadyScreen game={game} alias={alias} />
  if (round.stage === 'review') return <ReviewScreen game={game} round={round} alias={alias} />
  return <PlayScreen game={game} round={round} alias={alias} />
}
