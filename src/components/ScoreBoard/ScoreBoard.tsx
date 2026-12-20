import type { CSSProperties } from 'react'
import { playerColor } from '../../players/players'
import type { ScoredPlayer } from '../../players/scoring'
import styles from './ScoreBoard.module.css'

interface ScoreBoardProps {
  /** Names the list for screen readers, e.g. "Scores". */
  label: string
  players: readonly ScoredPlayer[]
  /** Points to win. When set, each player gets a bar towards it. */
  target?: number
  /**
   * On desktop, show the scores as a column beside the game (place it with `className`)
   * instead of a strip of chips above it.
   */
  side?: boolean
  /**
   * Phones hide the scores during play to keep the game on one screen; set this where the
   * scores are the point of the screen, such as a round's results.
   */
  showOnPhone?: boolean
  className?: string
}

/** Everyone's points during play, in seat order, with the leaders highlighted. */
export function ScoreBoard({
  label,
  players,
  target,
  side = false,
  showOnPhone = false,
  className,
}: ScoreBoardProps) {
  const top = Math.max(0, ...players.map((player) => player.score))
  const columns = players.length <= 4 ? players.length : Math.ceil(players.length / 2)

  return (
    <ol
      className={[styles.scores, side && styles.side, showOnPhone || styles.desktopOnly, className]
        .filter(Boolean)
        .join(' ')}
      aria-label={label}
      style={{ '--columns': columns, '--count': players.length } as CSSProperties}
    >
      {players.map((player, index) => (
        <li
          key={index}
          className={
            top > 0 && player.score === top ? `${styles.chip} ${styles.leader}` : styles.chip
          }
        >
          <span className={styles.name}>{player.name}</span>
          <span className={styles.score}>{player.score}</span>
          {target !== undefined && (
            <span
              className={styles.bar}
              aria-hidden="true"
              style={{
                width: `${Math.max(0, Math.min(100, (player.score / target) * 100))}%`,
                background: playerColor(index),
              }}
            />
          )}
        </li>
      ))}
    </ol>
  )
}
