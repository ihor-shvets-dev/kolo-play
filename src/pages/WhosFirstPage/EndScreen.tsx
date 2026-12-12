import { useTranslation } from 'react-i18next'
import { GameResults } from '../../components/GameResults/GameResults'
import { roundsPlayed, type Game } from '../../games/whos-first/whosFirst'
import type { WhosFirst } from './useWhosFirst'
import styles from './WhosFirstPage.module.css'

/** The winner (or a draw), the final standings, and a rematch. */
export function EndScreen({ game, whosFirst }: { game: Game; whosFirst: WhosFirst }) {
  const { t } = useTranslation()
  const rounds = t('results.rounds', { count: roundsPlayed(game) })
  const note = game.endedEarly ? `${rounds} · ${t('results.endedEarly')}` : rounds

  return (
    <section className={styles.screen}>
      <div className={styles.scroll}>
        <GameResults players={game.players} note={note} />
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
