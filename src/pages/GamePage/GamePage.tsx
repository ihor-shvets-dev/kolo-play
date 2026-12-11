import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { findGame } from '../../games/registry'
import { LinkButton } from '../../components/LinkButton/LinkButton'
import { NotFoundPage } from '../NotFoundPage/NotFoundPage'
import styles from '../placeholder.module.css'
import { GAME_SCREENS } from './gameScreens'
import { useGameTheme } from './useGameTheme'

/** Shows a game's screen, or a coming-soon placeholder until it is playable. */
export function GamePage() {
  const { t } = useTranslation()
  const { gameId } = useParams()
  const game = findGame(gameId)
  useGameTheme(game?.id)

  if (!game) return <NotFoundPage />

  const GameScreen = game.status === 'available' ? GAME_SCREENS[game.id] : undefined
  if (GameScreen) return <GameScreen />

  return (
    <section className={styles.page}>
      <span className={styles.emoji} aria-hidden="true">
        {game.emoji}
      </span>
      <h1 className={styles.title}>{t(`games.${game.id}.name`)}</h1>
      <p className={styles.text}>{t(`games.${game.id}.description`)}</p>
      <p className={styles.badge}>{t('game.comingSoon')}</p>
      <p className={styles.text}>{t('game.comingSoonDescription')}</p>
      <LinkButton to="/">{t('game.backToGames')}</LinkButton>
    </section>
  )
}
