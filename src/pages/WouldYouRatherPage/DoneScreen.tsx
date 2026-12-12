import { useTranslation } from 'react-i18next'
import { choices, skippedCount, type Game } from '../../games/would-you-rather/wouldYouRather'
import styles from './WouldYouRatherPage.module.css'

interface DoneScreenProps {
  game: Game
  onAgain: () => void
  onMenu: () => void
}

export function DoneScreen({ game, onAgain, onMenu }: DoneScreenProps) {
  const { t } = useTranslation()
  const chosen = choices(game)

  return (
    <section className={styles.screen}>
      <h1 className={styles.doneTitle}>{t('wouldYouRather.done.title')}</h1>
      <p className={styles.lead}>
        {t('wouldYouRather.done.stats', { chosen: chosen.length, skipped: skippedCount(game) })}
      </p>
      {chosen.length > 0 && (
        <ul className={styles.list}>
          {chosen.map((choice, index) => (
            <li key={index}>
              <span
                className={`${styles.dot} ${choice.side === 'a' ? styles.dotA : styles.dotB}`}
                aria-hidden="true"
              />
              <b>{choice.picked}</b>
              <span>{t('wouldYouRather.done.instead', { other: choice.other })}</span>
            </li>
          ))}
        </ul>
      )}
      <div className={styles.actions}>
        <button type="button" className={styles.start} onClick={onAgain}>
          {t('wouldYouRather.done.again')}
        </button>
        <button type="button" className={styles.ghost} onClick={onMenu}>
          {t('wouldYouRather.done.menu')}
        </button>
      </div>
    </section>
  )
}
