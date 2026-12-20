import { useTranslation } from 'react-i18next'
import { ActionBar } from '../../components/ActionBar/ActionBar'
import { Button } from '../../components/Button/Button'
import { GameTopBar } from '../../components/GameTopBar/GameTopBar'
import { RoundResults, type RoundResult } from '../../components/RoundResults/RoundResults'
import { ScoreBoard } from '../../components/ScoreBoard/ScoreBoard'
import {
  currentLap,
  finishedLap,
  formatTime,
  isOver,
  lapPoints,
  matchScores,
  scoreboard,
  type Match,
  type Turn,
} from '../../games/who-am-i/whoAmI'
import styles from './WhoAmIPage.module.css'
import type { WhoAmI } from './useWhoAmI'

/**
 * After everyone has guessed once: who got which word and how fast, who earned
 * the points, and the score of the game so far.
 */
export function RoundScreen({ game, match }: { game: WhoAmI; match: Match }) {
  const { t } = useTranslation()
  const lap = finishedLap(match) ?? []
  const points = lapPoints(match.mode, lap)
  const over = isOver(match)
  const scores = matchScores(match)
  const top = Math.max(...scores)
  const leaders = match.players.filter((_, index) => scores[index] === top).join(', ')

  // Most words first; in yes or no, the fastest guess first and the misses last.
  const rank = (turn: Turn) =>
    match.mode === 'fast' ? -turn.guessed : turn.guessed > 0 ? turn.ms : Infinity
  const rows: RoundResult[] = lap
    .map((turn, index) => ({ turn, earned: points[index] ?? 0 }))
    .sort((a, b) => rank(a.turn) - rank(b.turn))
    .map(({ turn, earned }) => {
      const base = { seat: turn.player, name: match.players[turn.player] ?? '', points: earned }
      if (match.mode === 'fast') {
        const detail = turn.words.join(', ') || t('whoAmI.round.noWords')
        return { ...base, detail, faded: turn.guessed === 0 }
      }
      const word = turn.words[0] ?? ''
      return turn.guessed > 0
        ? { ...base, detail: word, answer: formatTime(turn.ms) }
        : { ...base, detail: `${word} · ${t('whoAmI.round.missed')}`, faded: true }
    })
  const nobody = match.mode === 'yesNo' && points.every((earned) => earned === 0)

  return (
    <section className={styles.screen}>
      <GameTopBar
        titleAs="p"
        title={t('ui.round', { round: currentLap(match) - 1 })}
        subtitle={t('ui.playTo', { target: match.target })}
        endLabel={t('whoAmI.turn.end')}
        onEnd={game.endGame}
      />
      <ScoreBoard
        label={t('ui.scores')}
        players={scoreboard(match)}
        target={match.target}
        side
        showOnPhone
        className={styles.scores}
      />
      <div className={styles.roundMain}>
        <h1 className={styles.roundTitle}>{t('whoAmI.round.title')}</h1>
        <RoundResults label={t('whoAmI.round.title')} rows={rows} />
        {nobody && <p className={styles.muted}>{t('whoAmI.round.noPoint')}</p>}
        {over && (
          <p className={styles.banner}>
            {t('whoAmI.round.reached', { names: leaders, target: match.target })}
          </p>
        )}
      </div>
      <ActionBar className={styles.roundActions}>
        {over ? (
          <Button onClick={game.nextRound}>{t('whoAmI.round.toWinner')}</Button>
        ) : (
          <>
            <Button variant="secondary" onClick={game.endGame}>
              {t('whoAmI.round.finish')}
            </Button>
            <Button onClick={game.nextRound}>{t('whoAmI.round.continue')}</Button>
          </>
        )}
      </ActionBar>
    </section>
  )
}
