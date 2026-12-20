import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { GameInfo } from '../../games/registry'
import { GameArt } from '../GameArt/GameArt'
import styles from './GameCard.module.css'

interface GameCardProps {
  game: GameInfo
}

export function GameCard({ game }: GameCardProps) {
  const { t } = useTranslation()

  return (
    <Link to={`/games/${game.id}`} className={styles.card} data-game={game.id}>
      <span className={styles.art}>
        <GameArt game={game.id} size="card" />
      </span>
      <div className={styles.body}>
        <div className={styles.titleRow}>
          <h3 className={styles.name}>{t(`games.${game.id}.name`)}</h3>
          {game.status === 'comingSoon' && (
            <span className={styles.badge}>{t('game.comingSoon')}</span>
          )}
        </div>
        <p className={styles.description}>{t(`games.${game.id}.description`)}</p>
      </div>
    </Link>
  )
}
