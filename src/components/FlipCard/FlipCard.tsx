import { memo, type ReactNode } from 'react'
import styles from './FlipCard.module.css'

interface FlipCardProps {
  /** Face up: the word is showing. */
  open: boolean
  /** What a screen reader says: the hint while closed, the word once open. */
  label: string
  back: ReactNode
  front: ReactNode
  /** Without it the card can't be tapped. */
  onClick?: () => void
}

/**
 * One side of the card. While it faces away it keeps what it last showed, so its text
 * never changes in the middle of a turn.
 */
const Face = memo(
  function Face({ children }: { facing: boolean; children: ReactNode }) {
    return children
  },
  (_, next) => !next.facing,
)

/**
 * The big card a word hides on: it lies face down, then turns over in place. A game
 * colours it with `--card-back`, `--card-front`, `--card-dots` and their text colours.
 */
export function FlipCard({ open, label, back, front, onClick }: FlipCardProps) {
  return (
    <button
      type="button"
      className={open ? `${styles.card} ${styles.open}` : styles.card}
      aria-label={label}
      aria-live="polite"
      disabled={!onClick}
      onClick={onClick}
    >
      <span className={styles.flipper} aria-hidden="true">
        <span className={`${styles.face} ${styles.back}`}>
          <span className={styles.frame}>
            <Face facing={!open}>{back}</Face>
          </span>
        </span>
        <span className={`${styles.face} ${styles.front}`}>
          <Face facing={open}>{front}</Face>
        </span>
      </span>
    </button>
  )
}
