import type { ReactNode } from 'react'
import { EndScreen } from './EndScreen'
import { PlayScreen } from './PlayScreen'
import { ReadyScreen } from './ReadyScreen'
import { ReviewScreen } from './ReviewScreen'
import { AliasIntro, AliasRules, SetupScreen } from './SetupScreen'
import { useAlias, type Alias } from './useAlias'

/** Alias: set up teams, then each team explains words against the clock until one wins. */
export function AliasPage() {
  const alias = useAlias()
  return <TeamRounds alias={alias} intro={<AliasIntro />} rules={<AliasRules />} />
}

interface TeamRoundsProps {
  alias: Alias
  intro: ReactNode
  rules: ReactNode
}

/** Setup, then rounds until a team wins. Crocodile's team mode plays these too. */
export function TeamRounds({ alias, intro, rules }: TeamRoundsProps) {
  const { game, round } = alias

  if (!game) return <SetupScreen alias={alias} intro={intro} rules={rules} />
  if (game.over) return <EndScreen game={game} alias={alias} />
  if (!round) return <ReadyScreen game={game} alias={alias} />
  if (round.stage === 'review') return <ReviewScreen game={game} round={round} alias={alias} />
  return <PlayScreen game={game} round={round} alias={alias} />
}
