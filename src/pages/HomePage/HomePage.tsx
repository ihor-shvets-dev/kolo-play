import { useTranslation } from 'react-i18next'
import { GameCard } from '../../components/GameCard/GameCard'
import type { IconName } from '../../components/Icon/Icon'
import { Icon } from '../../components/Icon/Icon'
import type { Device } from '../../games/registry'
import { gamesByDevice } from '../../games/registry'
import styles from './HomePage.module.css'

const DEVICE_ICONS: Record<Device, IconName[]> = {
  phone: ['phone'],
  desktop: ['desktop'],
  any: ['phone', 'desktop'],
}

export function HomePage() {
  const { t } = useTranslation()

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <h1 className={styles.title}>{t('home.heroTitle')}</h1>
        <p className={styles.tagline}>{t('home.heroSubtitle')}</p>
      </section>

      <div className={styles.groups}>
        {gamesByDevice().map(({ device, games }) => (
          <section
            key={device}
            aria-labelledby={`games-${device}`}
            className={styles.group}
            data-device={device}
          >
            <h2 id={`games-${device}`} className={styles.groupTitle}>
              <span className={styles.icons}>
                {DEVICE_ICONS[device].map((name) => (
                  <Icon key={name} name={name} size={18} />
                ))}
              </span>
              {t(`home.devices.${device}`)}
            </h2>
            <ul className={styles.list}>
              {games.map((game) => (
                <li key={game.id}>
                  <GameCard game={game} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
