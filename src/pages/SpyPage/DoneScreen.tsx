import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Deal } from '../../games/spy/spy'
import styles from './SpyPage.module.css'
import { useLocationName } from './useLocationName'

interface DoneScreenProps {
  deal: Deal
  names: readonly string[]
  onAgain: () => void
  onSettings: () => void
}

/** After the deal: who asks first, the location cheat sheet and the final reveal. */
export function DoneScreen({ deal, names, onAgain, onSettings }: DoneScreenProps) {
  const { t } = useTranslation()
  const { name, locale } = useLocationName()
  const [reveal, setReveal] = useState<'hidden' | 'armed' | 'shown'>('hidden')
  const nameOf = (player: number) => names[player] ?? String(player + 1)
  const spies = deal.spies.map(nameOf).join(', ')
  const locations = deal.pool.map(name).sort((a, b) => a.localeCompare(b, locale))

  return (
    <section className={styles.screen}>
      <h1 className={styles.doneTitle}>{t('spy.done.title')}</h1>
      <p className={styles.sub}>{t('spy.done.text')}</p>

      <div className={styles.starter}>
        <p className={styles.muted}>{t('spy.done.starter')}</p>
        <strong>{nameOf(deal.starter)}</strong>
      </div>

      <h2 className={styles.rowTitle}>{t('spy.done.locationsTitle')}</h2>
      <p className={styles.muted}>{t('spy.done.locationsNote')}</p>
      <ul className={styles.locations}>
        {locations.map((location) => (
          <li key={location}>{location}</li>
        ))}
      </ul>

      {reveal === 'shown' ? (
        <div className={styles.result} aria-live="polite">
          <span>{t('spy.done.location')}</span>
          <strong>{name(deal.location)}</strong>
          <span>
            {deal.spies.length > 1
              ? t('spy.done.spiesAre', { players: spies })
              : t('spy.done.spyIs', { players: spies })}
          </span>
        </div>
      ) : (
        <button
          type="button"
          className={styles.ghost}
          onClick={() => setReveal(reveal === 'hidden' ? 'armed' : 'shown')}
        >
          {reveal === 'hidden' ? t('spy.done.reveal') : t('spy.done.revealConfirm')}
        </button>
      )}

      <button type="button" className={styles.primary} onClick={onAgain}>
        {t('spy.done.again')}
      </button>
      <button type="button" className={styles.ghost} onClick={onSettings}>
        {t('spy.done.settings')}
      </button>
    </section>
  )
}
