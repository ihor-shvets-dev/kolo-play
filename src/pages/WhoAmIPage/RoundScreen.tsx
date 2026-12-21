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
  lapWinner,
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
  const winner = lapWinner(lap)
  const over = isOver(match)
  const scores = matchScores(match)
  const top = Math.max(...scores)
  const leaders = match.players.filter((_, index) => scores[index] === top).join(', ')

  // The fastest guess first, the misses last.
  const rank = (turn: Turn) => (turn.guessed ? turn.ms : Infinity)
  const rows: RoundResult[] = [...lap]
    .sort((a, b) => rank(a) - rank(b))
    .map(({ player, word, guessed, ms }) => {
      const base = {
        seat: player,
        name: match.players[player] ?? '',
        points: player === winner ? 1 : 0,
      }
      return guessed
        ? { ...base, detail: word, answer: formatTime(ms) }
        : { ...base, detail: `${word} · ${t('whoAmI.round.missed')}`, faded: true }
    })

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
        {winner === null && <p className={styles.muted}>{t('whoAmI.round.noPoint')}</p>}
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
