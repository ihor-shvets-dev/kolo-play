import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { findGame } from '../../games/registry'
import { LinkButton } from '../../components/LinkButton/LinkButton'
import { NotFoundPage } from '../NotFoundPage/NotFoundPage'
import styles from '../placeholder.module.css'

/** Placeholder until each game gets its own screens. */
export function GamePage() {
  const { t } = useTranslation()
  const { gameId } = useParams()
  const game = findGame(gameId)

  if (!game) return <NotFoundPage />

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
