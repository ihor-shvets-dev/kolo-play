import type { CSSProperties } from 'react'
import styles from './CardWord.module.css'

/**
 * The word on a game's card, as big as fits: its longest part always stays on one line,
 * so no word breaks in the middle. A game caps the size with `--word-max`.
 */
export function CardWord({ word }: { word: string }) {
  const longest = Math.max(4, ...word.split(/[\s-]/).map((part) => part.length))
  return (
    <span className={styles.box}>
      <span className={styles.word} style={{ '--longest': longest } as CSSProperties}>
        {word}
      </span>
    </span>
  )
}
