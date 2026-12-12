import type { ReactNode } from 'react'
import styles from './GameIntro.module.css'

interface GameIntroProps {
  /** The game's name, the page heading. Can hold a styled mark like "?". */
  title: ReactNode
  tagline?: ReactNode
  /** Optional decoration above the title, hidden from screen readers. */
  art?: ReactNode
}

/** The top of a game's first screen: art, name and a one-line pitch. */
export function GameIntro({ title, tagline, art }: GameIntroProps) {
  return (
    <div className={styles.intro}>
      {art && (
        <div className={styles.art} aria-hidden="true">
          {art}
        </div>
      )}
      <h1 className={styles.title}>{title}</h1>
      {tagline && <p className={styles.tagline}>{tagline}</p>}
    </div>
  )
}
