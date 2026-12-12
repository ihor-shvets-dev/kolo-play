import { useTranslation } from 'react-i18next'
import { leaders, roundsPlayed, standings, type Game } from '../../games/whos-first/whosFirst'
import type { WhosFirst } from './useWhosFirst'
import styles from './WhosFirstPage.module.css'

const MEDALS = ['🥇', '🥈', '🥉']

/** The winner (or a draw), the final standings, and a rematch. */
export function EndScreen({ game, whosFirst }: { game: Game; whosFirst: WhosFirst }) {
  const { t } = useTranslation()
  const top = leaders(game)
  const topScore = game.players[top[0] ?? 0]?.score ?? 0
  const rounds = roundsPlayed(game)
  const nobodyScored = topScore === 0
  const isDraw = !nobodyScored && top.length > 1
  const winners = nobodyScored ? [] : top

  let icon = '🏆'
  let label: string = t('whosFirst.end.winner')
  let title = game.players[top[0] ?? 0]?.name ?? ''
  let summary: string = t('whosFirst.end.summary', { points: topScore, rounds })
  if (game.endedEarly && !isDraw && !nobodyScored) summary += ` · ${t('whosFirst.end.endedEarly')}`
  if (nobodyScored) {
    icon = '🏁'
    label = t('whosFirst.end.over')
    title = t('whosFirst.end.noWinner')
    summary = t('whosFirst.end.noPoints', { rounds })
  } else if (isDraw) {
    icon = '🤝'
    label = t('whosFirst.end.draw')
    title = top.map((index) => game.players[index]?.name).join(t('whosFirst.end.and'))
    summary = t('whosFirst.end.drawSummary', { points: topScore, rounds })
  }

  return (
    <section className={styles.screen}>
      <div className={`${styles.scroll} ${styles.win}`}>
        <p className={styles.trophy} aria-hidden="true">
          {icon}
        </p>
        <p className={styles.winLabel}>{label}</p>
        <h1 className={styles.winName}>{title}</h1>
        <p className={styles.muted}>{summary}</p>
        <ol className={styles.standings}>
          {standings(game).map(({ player, place }) => {
            const entry = game.players[player]
            if (!entry) return null
            return (
              <li
                key={player}
                className={
                  winners.includes(player) ? `${styles.standing} ${styles.first}` : styles.standing
                }
              >
                <span className={styles.place}>
                  {nobodyScored ? '–' : (MEDALS[place - 1] ?? place)}
                </span>
                <span className={styles.standingName}>{entry.name}</span>
                <span className={styles.standingScore}>{entry.score}</span>
              </li>
            )
          })}
        </ol>
      </div>
      <div className={styles.footer}>
        <button type="button" className={styles.primary} onClick={whosFirst.rematch}>
          {t('whosFirst.end.rematch')}
        </button>
        <button type="button" className={styles.secondary} onClick={whosFirst.newGame}>
          {t('whosFirst.end.newGame')}
        </button>
        <button
          type="button"
          className={styles.textButton}
          onClick={game.endedEarly ? whosFirst.resume : whosFirst.undo}
        >
          {game.endedEarly ? t('whosFirst.end.backToGame') : t('whosFirst.end.undoLast')}
        </button>
      </div>
    </section>
  )
}
