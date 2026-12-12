import { playerColor } from '../../players/players'
import styles from './WhosCloserPage.module.css'

interface PlayerAvatarProps {
  name: string
  index: number
  size?: 'sm' | 'md' | 'lg'
}

/** A coloured square with the player's initial. Each player keeps one colour all game. */
export function PlayerAvatar({ name, index, size = 'md' }: PlayerAvatarProps) {
  return (
    <span
      className={`${styles.avatar} ${styles[`avatar-${size}`]}`}
      style={{ background: playerColor(index) }}
      aria-hidden="true"
    >
      {(name.trim()[0] ?? '?').toLocaleUpperCase()}
    </span>
  )
}
