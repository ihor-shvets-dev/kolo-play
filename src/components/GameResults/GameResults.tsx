import { useEffect, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ActionBar } from '../ActionBar/ActionBar'
import { sounds } from '../../feedback/sounds'
import { outcome, standings, winners, type Scored } from '../../players/scoring'
import styles from './GameResults.module.css'

const MEDALS = ['🥇', '🥈', '🥉']
const FANFARE_DELAY_MS = 350
const ICONS = { win: '🏆', draw: '🤝', noPoints: '🏁' } as const

export interface ResultPlayer extends Scored {
  name: string
}

interface GameResultsProps {
  players: readonly ResultPlayer[]
  /** A game-specific line under the headline, such as the number of rounds. */
  note?: string
  /** What to show on the right of each row. Defaults to the score. */
  detail?: (player: ResultPlayer) => string
  /** The buttons that follow (rematch, new game): at the bottom on a phone, under the table on desktop. */
  actions?: ReactNode
}

/**
 * The end of every individual game: the winner (or a draw), then everyone's
 * place. It uses only accent tokens, so it glows in the colours of the game.
 */
export function GameResults({ players, note, detail, actions }: GameResultsProps) {
  const { t } = useTranslation()
  const result = outcome(players)
  const top = winners(players)
  const topScore = players[top[0] ?? 0]?.score ?? 0
  const names = top.map((index) => players[index]?.name).join(t('results.and'))

  // A short pause lets the last point's "ding" finish before the fanfare.
  const celebrate = result !== 'noPoints'
  useEffect(() => {
    if (!celebrate) return
    const timer = setTimeout(sounds.win, FANFARE_DELAY_MS)
    return () => clearTimeout(timer)
  }, [celebrate])

  return (
    <div className={styles.results}>
      <p className={styles.trophy} aria-hidden="true">
        {ICONS[result]}
      </p>
      <p className={styles.label}>{t(`results.${result}.label`)}</p>
      <h1 className={styles.title}>
        {result === 'noPoints' ? t('results.noPoints.title') : names}
      </h1>
      <p className={styles.summary}>
        {[t(`results.${result}.summary`, { count: topScore }), note].filter(Boolean).join(' · ')}
      </p>

      <h2 className={styles.tableTitle}>{t('results.table')}</h2>
      <ol className={styles.standings}>
        {standings(players).map(({ player, place }) => {
          const entry = players[player]
          if (!entry) return null
          return (
            <li
              key={player}
              className={top.includes(player) ? `${styles.row} ${styles.first}` : styles.row}
            >
              <span className={styles.place}>
                {result === 'noPoints' ? '–' : (MEDALS[place - 1] ?? place)}
              </span>
              <span className={styles.name}>{entry.name}</span>
              <span className={styles.score}>{detail ? detail(entry) : entry.score}</span>
            </li>
          )
        })}
      </ol>
      {actions && <ActionBar className={styles.actions}>{actions}</ActionBar>}
    </div>
  )
}
