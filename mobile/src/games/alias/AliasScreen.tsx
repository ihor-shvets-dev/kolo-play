import type { ReactNode } from 'react'
import { EndScreen, ReadyScreen, ReviewScreen } from './BetweenRounds'
import { PlayScreen } from './PlayScreen'
import { AliasHome, SetupScreen } from './SetupScreen'
import { useAlias, type Alias } from './useAlias'

/** Alias: set up teams, then each team explains words against the clock until one wins. */
export function AliasScreen() {
  const alias = useAlias()
  return <TeamRounds alias={alias} home={<AliasHome />} />
}

/** Setup, then rounds until a team wins. Crocodile's team mode plays these too. */
export function TeamRounds({ alias, home }: { alias: Alias; home: ReactNode }) {
  const { game, round } = alias

  if (!game) return <SetupScreen alias={alias} home={home} />
  if (game.over) return <EndScreen game={game} alias={alias} />
  if (!round) return <ReadyScreen game={game} alias={alias} />
  if (round.stage === 'review') return <ReviewScreen game={game} round={round} alias={alias} />
  return <PlayScreen game={game} round={round} alias={alias} />
}
