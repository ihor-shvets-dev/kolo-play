import { useTranslation } from 'react-i18next'
import { leaders, type Game } from '../../games/whos-closer/whosCloser'
import { Scoreboard } from './Scoreboard'
import type { WhosCloser } from './useWhosCloser'
import styles from './WhosCloserPage.module.css'

export function EndScreen({ game, actions }: { game: Game; actions: WhosCloser }) {
  const { t } = useTranslation()
  const winners = leaders(game)
  const nobodyScored = game.players.every((player) => player.score === 0)
  const topScore = game.players[winners[0] ?? 0]?.score ?? 0

  return (
    <section className={styles.screen}>
      <div className={styles.scroll}>
        {nobodyScored ? (
          <>
            <p className={styles.trophy} aria-hidden="true">
              🤷
            </p>
            <h1 className={styles.winner}>{t('whosCloser.end.noWinner')}</h1>
            <p className={styles.winnerNote}>{t('whosCloser.end.noPoints')}</p>
          </>
        ) : (
          <>
            <p className={styles.trophy} aria-hidden="true">
              🏆
            </p>
            <p className={styles.winnerNote}>
              {winners.length > 1 ? t('whosCloser.end.winners') : t('whosCloser.end.winner')}
            </p>
            <h1 className={styles.winner}>
              {winners.map((index) => game.players[index]?.name).join(t('whosCloser.end.and'))}
            </h1>
            <p className={styles.winnerNote}>
              {t('whosCloser.end.summary', { points: topScore, rounds: game.round })}
            </p>
          </>
        )}
        <h2 className={styles.sectionTitle}>{t('whosCloser.end.finalTable')}</h2>
        <Scoreboard game={game} />
      </div>
      <div className={styles.footer}>
        <button type="button" className={styles.primary} onClick={actions.playAgain}>
          {t('whosCloser.end.playAgain')}
        </button>
        <button type="button" className={styles.secondary} onClick={actions.backToSetup}>
          {t('whosCloser.end.changeSettings')}
        </button>
      </div>
    </section>
  )
}
