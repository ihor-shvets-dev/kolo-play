import type { CSSProperties } from 'react'
import { ranking, type Game } from '../../games/alias/alias'
import styles from './AliasPage.module.css'
import { formatScore } from './formatScore'
import { teamColor } from './teamColor'

interface ScoreboardProps {
  game: Game
  /** Team to mark with `tag`, e.g. the one explaining or the winner. */
  highlight?: number | null
  tag?: string
  /** Sort by score instead of turn order. */
  sorted?: boolean
}

/** Teams with their scores and a bar towards the target. */
export function Scoreboard({ game, highlight = null, tag, sorted = false }: ScoreboardProps) {
  const order = sorted ? ranking(game) : game.teams.map((_, index) => index)
  return (
    <ol className={styles.board}>
      {order.map((index) => {
        const team = game.teams[index]
        if (!team) return null
        const progress = Math.max(0, Math.min(1, team.score / game.settings.target))
        return (
          <li
            key={index}
            className={styles.boardRow}
            style={{ '--team': teamColor(team.color) } as CSSProperties}
          >
            <span className={styles.boardName}>
              <span className={styles.dot} aria-hidden="true" />
              <span className={styles.ellipsis}>{team.name}</span>
              {index === highlight && tag && <span className={styles.tag}>{tag}</span>}
            </span>
            <span className={styles.boardScore}>{formatScore(team.score)}</span>
            <span className={styles.bar} aria-hidden="true">
              <span style={{ transform: `scaleX(${progress})` }} />
            </span>
          </li>
        )
      })}
    </ol>
  )
}
