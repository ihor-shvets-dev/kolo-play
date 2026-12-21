import type { ReactNode } from 'react'
import { Icon, type IconName } from '../Icon/Icon'
import styles from './GameTopBar.module.css'

interface GameTopBarProps {
  /** The screen heading, e.g. "Round 3" or the game's name. */
  title: ReactNode
  /** A short line under it, e.g. "Play to 10". */
  subtitle?: ReactNode
  /** Names the end button for screen readers. */
  endLabel: string
  onEnd: () => void
  /** The button's picture: a flag to end the game, or a pause while a round runs. */
  icon?: IconName
  /** Use `p` when the screen's own heading sits below, such as a quiz question. */
  titleAs?: 'h1' | 'p'
}

/** The strip above every game in play: where you are, and a way to end the game. */
export function GameTopBar({
  title,
  subtitle,
  endLabel,
  onEnd,
  icon = 'flag',
  titleAs = 'h1',
}: GameTopBarProps) {
  const Title = titleAs
  return (
    <div className={styles.bar}>
      <div className={styles.info}>
        <Title className={styles.title}>{title}</Title>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
      <button type="button" className={styles.end} aria-label={endLabel} onClick={onEnd}>
        <Icon name={icon} />
      </button>
    </div>
  )
}
