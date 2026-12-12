import { useTranslation } from 'react-i18next'
import { PlayerList } from '../../components/PlayerList/PlayerList'
import type { PlayersError } from '../../players/players'
import { LOCATION_CATEGORIES, LOCATIONS } from '../../games/spy/locations/bank'
import {
  locationPool,
  MAX_PLAYERS,
  maxSpies,
  MIN_PLAYERS,
  toggleCategory,
  type SpySettings,
} from '../../games/spy/spy'
import styles from './SpyPage.module.css'

interface SetupScreenProps {
  settings: SpySettings
  error: PlayersError | null
  onChange: (settings: SpySettings) => void
  onEditPlayers: () => void
  onStart: () => void
}

export function SetupScreen({
  settings,
  error,
  onChange,
  onEditPlayers,
  onStart,
}: SetupScreenProps) {
  const { t } = useTranslation()
  const poolSize = locationPool(settings.categories).length
  const spyLimit = maxSpies(settings.players)

  return (
    <section className={styles.screen}>
      <h1 className={styles.title}>{t('games.spy.name')}</h1>
      <p className={styles.sub}>{t('spy.tagline')}</p>

      <h2 className={styles.rowTitle}>{t('spy.players')}</h2>
      <PlayerList minPlayers={MIN_PLAYERS} maxPlayers={MAX_PLAYERS} onEdit={onEditPlayers} />

      <div className={styles.rows}>
        <Stepper
          title={t('spy.spies')}
          hint={spyLimit === 1 ? t('spy.spiesOnlyOne') : t('spy.spiesMax', { max: spyLimit })}
          value={settings.spies}
          min={1}
          max={spyLimit}
          lessLabel={t('spy.fewerSpies')}
          moreLabel={t('spy.moreSpies')}
          onChange={(spies) => onChange({ ...settings, spies })}
        />
      </div>

      <div className={styles.categoriesHead}>
        <h2 className={styles.rowTitle}>{t('spy.categoriesTitle')}</h2>
        {poolSize > 0 && (
          <span className={styles.muted}>{t('spy.locationCount', { count: poolSize })}</span>
        )}
      </div>
      <div className={styles.chips}>
        {LOCATION_CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            className={styles.chip}
            aria-pressed={settings.categories.includes(category)}
            onClick={() => onChange(toggleCategory(settings, category))}
          >
            {t(`spy.categories.${category}`)} <small>{LOCATIONS[category].length}</small>
          </button>
        ))}
      </div>

      {(poolSize === 0 || error) && (
        <p className={styles.error} role="alert">
          {error ? t(`players.errors.${error}`, { max: MAX_PLAYERS }) : t('spy.noCategories')}
        </p>
      )}
      <button type="button" className={styles.primary} disabled={poolSize === 0} onClick={onStart}>
        {t('spy.deal')}
      </button>
    </section>
  )
}

interface StepperProps {
  title: string
  hint: string
  value: number
  min: number
  max: number
  lessLabel: string
  moreLabel: string
  onChange: (value: number) => void
}

function Stepper(props: StepperProps) {
  return (
    <div className={styles.row}>
      <div>
        <h2 className={styles.rowTitle}>{props.title}</h2>
        <p className={styles.muted}>{props.hint}</p>
      </div>
      <div className={styles.stepper}>
        <button
          type="button"
          aria-label={props.lessLabel}
          disabled={props.value <= props.min}
          onClick={() => props.onChange(props.value - 1)}
        >
          −
        </button>
        <output aria-live="polite" aria-label={props.title}>
          {props.value}
        </output>
        <button
          type="button"
          aria-label={props.moreLabel}
          disabled={props.value >= props.max}
          onClick={() => props.onChange(props.value + 1)}
        >
          +
        </button>
      </div>
    </div>
  )
}
