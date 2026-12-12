import type { Game } from '../../games/whos-closer/whosCloser'
import { standings } from '../../players/scoring'
import { playerColor } from '../../players/players'
import styles from './WhosCloserPage.module.css'

/** Players by score, with a progress bar towards the target. */
export function Scoreboard({ game }: { game: Game }) {
  return (
    <ol className={`${styles.card} ${styles.board}`}>
      {standings(game.players).map(({ player, place }) => {
        const { name, score } = game.players[player] ?? { name: '', score: 0 }
        const progress = Math.max(0, Math.min(100, (score / game.target) * 100))
        return (
          <li key={player} className={styles.boardRow}>
            <span className={styles.place}>{place}</span>
            <span className={styles.boardName}>{name}</span>
            <span className={styles.boardScore}>{score < 0 ? `−${-score}` : score}</span>
            <span className={styles.progress} aria-hidden="true">
              <span style={{ width: `${progress}%`, background: playerColor(player) }} />
            </span>
          </li>
        )
      })}
    </ol>
  )
}
