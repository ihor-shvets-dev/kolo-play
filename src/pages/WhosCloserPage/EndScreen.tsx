import { useTranslation } from 'react-i18next'
import { GameResults } from '../../components/GameResults/GameResults'
import type { Game } from '../../games/whos-closer/whosCloser'
import type { WhosCloser } from './useWhosCloser'
import styles from './WhosCloserPage.module.css'

export function EndScreen({ game, actions }: { game: Game; actions: WhosCloser }) {
  const { t } = useTranslation()
  return (
    <section className={styles.screen}>
      <div className={styles.scroll}>
        <GameResults players={game.players} note={t('results.rounds', { count: game.round })} />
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
