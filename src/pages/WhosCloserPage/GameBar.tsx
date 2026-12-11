import { Icon } from '../../components/Icon/Icon'
import { useTranslation } from 'react-i18next'
import type { Game } from '../../games/whos-closer/whosCloser'
import styles from './WhosCloserPage.module.css'

export function GameBar({ game, onQuit }: { game: Game; onQuit: () => void }) {
  const { t } = useTranslation()
  return (
    <div className={styles.bar}>
      <span className={styles.muted}>
        {t('whosCloser.status', { round: game.round, target: game.target })}
      </span>
      <button
        type="button"
        className={styles.iconButton}
        aria-label={t('whosCloser.quit')}
        onClick={onQuit}
      >
        <Icon name="close" />
      </button>
    </div>
  )
}
