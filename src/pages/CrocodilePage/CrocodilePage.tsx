import { useTranslation } from 'react-i18next'
import { LEVELS } from '../../games/crocodile/crocodile'
import styles from './CrocodilePage.module.css'
import { useCrocodile } from './useCrocodile'

/** Long words get a smaller font so they always fit on the card. */
function wordSize(word: string): string {
  if (word.length <= 6) return styles.wordXl
  if (word.length <= 10) return styles.wordLg
  if (word.length <= 18) return styles.wordMd
  return styles.wordSm
}

export function CrocodilePage() {
  const { t } = useTranslation()
  const game = useCrocodile()
  const { level, score, current } = game.state
  const isOpen = current !== null

  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{t('games.crocodile.name')}</h1>
        <fieldset className={styles.levels} aria-label={t('crocodile.levels.label')}>
          {LEVELS.map((option) => (
            <button
              key={option}
              type="button"
              className={styles.level}
              aria-pressed={option === level}
              onClick={() => game.chooseLevel(option)}
            >
              {t(`crocodile.levels.${option}`)}
            </button>
          ))}
        </fieldset>
      </header>

      <button
        type="button"
        className={isOpen ? `${styles.card} ${styles.open}` : styles.card}
        aria-label={
          isOpen
            ? t('crocodile.card.wordLabel', { word: current })
            : t('crocodile.card.closedLabel')
        }
        aria-live="polite"
        onClick={game.reveal}
      >
        <span className={styles.flipper} aria-hidden="true">
          <span className={`${styles.face} ${styles.back}`}>
            <span className={styles.frame}>
              <span className={styles.croc}>🐊</span>
              <span className={styles.brand}>{t('games.crocodile.name')}</span>
              <span className={styles.hint}>{t('crocodile.card.hint')}</span>
              <span className={styles.note}>{t('crocodile.card.note')}</span>
            </span>
          </span>
          <span className={`${styles.face} ${styles.front}`}>
            <span className={styles.levelName}>{t(`crocodile.levelName.${level}`)}</span>
            {current !== null && (
              // A new key restarts the pop animation each time the word changes.
              <span key={current} className={`${styles.word} ${wordSize(current)}`}>
                {current}
              </span>
            )}
          </span>
        </span>
      </button>

      <div className={styles.actions}>
        {isOpen && (
          <>
            <button type="button" className={styles.guessed} onClick={game.markGuessed}>
              {t('crocodile.guessed')}
            </button>
            <button type="button" className={styles.skip} onClick={game.skip}>
              {t('crocodile.skip')}
            </button>
          </>
        )}
      </div>

      <footer className={styles.footer}>
        <span>{t('crocodile.score', { score })}</span>
        <button type="button" className={styles.reset} onClick={game.reset}>
          {t('crocodile.reset')}
        </button>
      </footer>
    </section>
  )
}
