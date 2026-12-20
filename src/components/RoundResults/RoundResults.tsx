import { playerColor } from '../../players/players'
import styles from './RoundResults.module.css'

export interface RoundResult {
  /** The player's seat, which picks their colour. */
  seat: number
  name: string
  /** A short line under the name, such as the word they had or how far off they were. */
  detail: string
  /** Their answer or time, on the right. */
  answer?: string
  /** Points this round: shown as +2, 0 or −1. */
  points: number
  /** Greys out a player who passed or missed. */
  faded?: boolean
}

interface RoundResultsProps {
  /** Names the list for screen readers, e.g. "Round answers". */
  label: string
  rows: readonly RoundResult[]
}

/** How one round went for each player: what they did and the points it earned. */
export function RoundResults({ label, rows }: RoundResultsProps) {
  return (
    <ul className={styles.results} aria-label={label}>
      {rows.map((row) => {
        const tone = row.points > 0 ? styles.plus : row.points < 0 ? styles.minus : ''
        return (
          <li key={row.seat} className={row.faded ? `${styles.row} ${styles.faded}` : styles.row}>
            <span
              className={styles.avatar}
              style={{ background: playerColor(row.seat) }}
              aria-hidden="true"
            >
              {(row.name.trim()[0] ?? '?').toLocaleUpperCase()}
            </span>
            <div className={styles.info}>
              <p className={styles.name}>{row.name}</p>
              <p className={styles.detail}>{row.detail}</p>
            </div>
            {row.answer && <span className={styles.answer}>{row.answer}</span>}
            <span className={`${styles.points} ${tone}`}>
              {row.points > 0 ? `+${row.points}` : row.points < 0 ? `−${-row.points}` : '0'}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
