import { useState } from 'react'
import { ActionBar } from '../../components/ActionBar/ActionBar'
import { Button } from '../../components/Button/Button'
import { useTranslation } from 'react-i18next'
import type { Round } from '../../games/spy/spy'
import styles from './SpyPage.module.css'
import { useLocationName } from './useLocationName'

interface DoneScreenProps {
  round: Round
  onReveal: () => void
  onAgain: () => void
  onSettings: () => void
}

/** After the deal: who asks first, the final reveal, and what to play next at the bottom. */
export function DoneScreen({ round, onReveal, onAgain, onSettings }: DoneScreenProps) {
  const { t } = useTranslation()
  const { name } = useLocationName()
  const { deal, names, revealed } = round
  // Revealing takes a second tap, so nobody spoils the round by accident.
  const [armed, setArmed] = useState(false)
  const nameOf = (player: number) => names[player] ?? String(player + 1)
  const spies = deal.spies.map(nameOf).join(', ')

  return (
    <section className={styles.screen}>
      <div className={styles.doneIntro}>
        <h1 className={styles.doneTitle}>{t('spy.done.title')}</h1>
        <p className={styles.sub}>{deal.decoy ? t('spy.done.textHidden') : t('spy.done.text')}</p>

        <div className={styles.starter}>
          <p className={styles.muted}>{t('spy.done.starter')}</p>
          <strong>{nameOf(deal.starter)}</strong>
        </div>

        {revealed ? (
          <div className={styles.result} aria-live="polite">
            <span>{t('spy.done.location')}</span>
            <strong>{name(deal.location)}</strong>
            <span>
              {deal.spies.length > 1
                ? t('spy.done.spiesAre', { players: spies })
                : t('spy.done.spyIs', { players: spies })}
            </span>
            {deal.decoy && (
              <span>
                {deal.spies.length > 1
                  ? t('spy.done.spiesSaw', { location: name(deal.decoy) })
                  : t('spy.done.spySaw', { location: name(deal.decoy) })}
              </span>
            )}
          </div>
        ) : (
          <button
            type="button"
            className={styles.ghost}
            onClick={() => (armed ? onReveal() : setArmed(true))}
          >
            {armed ? t('spy.done.revealConfirm') : t('spy.done.reveal')}
          </button>
        )}
      </div>

      <ActionBar>
        <Button onClick={onAgain}>{t('ui.playAgain')}</Button>
        <Button variant="secondary" onClick={onSettings}>
          {t('ui.changeSettings')}
        </Button>
      </ActionBar>
    </section>
  )
}
