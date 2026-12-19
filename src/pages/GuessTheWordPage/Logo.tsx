import { useTranslation } from 'react-i18next'
import styles from './GuessTheWordPage.module.css'

/**
 * The game's name for the page heading, shown like a word mid-game: green letters guessed,
 * gray still hidden, red ones missed.
 */
const TONES = [styles.hit, styles.rest, styles.hit, styles.miss, styles.hit, styles.rest]

export function Logo({ size = 'large' }: { size?: 'large' | 'small' }) {
  const { t } = useTranslation()
  const name = t('games.guess-the-word.name')
  const words = name.split(' ')
  const starts = words.map((_, index) =>
    words.slice(0, index).reduce((sum, word) => sum + word.length, 0),
  )
  return (
    <span className={size === 'large' ? styles.logo : `${styles.logo} ${styles.logoSmall}`}>
      <span className={styles.srOnly}>{name}</span>
      <span className={styles.logoWords} aria-hidden="true">
        {words.map((word, wordIndex) => (
          <span key={wordIndex} className={styles.logoWord}>
            {[...word].map((letter, letterIndex) => {
              const at = (starts[wordIndex] ?? 0) + letterIndex
              return (
                <span key={at} className={`${styles.logoLetter} ${TONES[at % TONES.length]}`}>
                  {letter.toLocaleUpperCase()}
                </span>
              )
            })}
          </span>
        ))}
      </span>
    </span>
  )
}
