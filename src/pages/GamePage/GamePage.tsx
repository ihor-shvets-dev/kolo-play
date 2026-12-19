import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { findGame } from '../../games/registry'
import type { GameInfo } from '../../games/registry'
import { LinkButton } from '../../components/LinkButton/LinkButton'
import { NotFoundPage } from '../NotFoundPage/NotFoundPage'
import placeholder from '../placeholder.module.css'
import styles from './GamePage.module.css'
import { GAME_SCREENS } from './gameScreens'
import { useGameTheme } from './useGameTheme'
import { useSettings } from '../../settings/useSettings'
import { useWakeLock } from '../../hooks/useWakeLock'

/** Shows a game's screen, or a coming-soon placeholder until it is playable. */
export function GamePage() {
  const { gameId } = useParams()
  const game = findGame(gameId)
  useGameTheme(game?.id)
  useWakeLock(useSettings().keepScreenOn && game?.status === 'available')

  if (!game) return <NotFoundPage />

  const GameScreen = game.status === 'available' ? GAME_SCREENS[game.id] : undefined

  return (
    <div className={styles.stage}>{GameScreen ? <GameScreen /> : <ComingSoon game={game} />}</div>
  )
}

function ComingSoon({ game }: { game: GameInfo }) {
  const { t } = useTranslation()

  return (
    <section className={placeholder.page}>
      <span className={placeholder.emoji} aria-hidden="true">
        {game.emoji}
      </span>
      <h1 className={placeholder.title}>{t(`games.${game.id}.name`)}</h1>
      <p className={placeholder.text}>{t(`games.${game.id}.description`)}</p>
      <p className={placeholder.badge}>{t('game.comingSoon')}</p>
      <p className={placeholder.text}>{t('game.comingSoonDescription')}</p>
      <LinkButton to="/">{t('game.backToGames')}</LinkButton>
    </section>
  )
}
