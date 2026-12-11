import { useTranslation } from 'react-i18next'
import { GameCard } from '../../components/GameCard/GameCard'
import { GAMES } from '../../games/registry'
import styles from './HomePage.module.css'

export function HomePage() {
  const { t } = useTranslation()

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <h1 className={styles.title}>{t('home.heroTitle')}</h1>
        <p className={styles.tagline}>{t('home.heroSubtitle')}</p>
      </section>

      <section aria-labelledby="games-heading" className={styles.games}>
        <h2 id="games-heading" className={styles.sectionTitle}>
          {t('home.title')}
        </h2>
        <ul className={styles.list}>
          {GAMES.map((game) => (
            <li key={game.id}>
              <GameCard game={game} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
