import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { GameInfo } from '../../games/registry'
import styles from './GameCard.module.css'

interface GameCardProps {
  game: GameInfo
}

export function GameCard({ game }: GameCardProps) {
  const { t } = useTranslation()
  const players =
    game.maxPlayers === undefined
      ? t('home.playersCountMin', { min: game.minPlayers })
      : t('home.playersCount', { min: game.minPlayers, max: game.maxPlayers })

  return (
    <Link to={`/games/${game.id}`} className={styles.card} data-game={game.id}>
      <span className={styles.emoji} aria-hidden="true">
        {game.emoji}
      </span>
      <div className={styles.body}>
        <div className={styles.titleRow}>
          <h2 className={styles.name}>{t(`games.${game.id}.name`)}</h2>
          {game.status === 'comingSoon' && (
            <span className={styles.badge}>{t('game.comingSoon')}</span>
          )}
        </div>
        <p className={styles.description}>{t(`games.${game.id}.description`)}</p>
        <p className={styles.meta}>{players}</p>
      </div>
    </Link>
  )
}
