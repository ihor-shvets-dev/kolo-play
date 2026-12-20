import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { Button } from '../../components/Button/Button'
import { OptionGroup } from '../../components/OptionGroup/OptionGroup'
import { PlayerList } from '../../components/PlayerList/PlayerList'
import { setRoster, useRoster } from '../../components/PlayerList/usePlayers'
import { SettingsSection } from '../../components/SettingsSection/SettingsSection'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { StepHeader } from '../../components/StepHeader/StepHeader'
import { TeamsEditor } from '../../components/TeamsEditor/TeamsEditor'
import { MAX_PLAYERS } from '../../players/players'
import { DEFAULT_ROSTER, setPlayerCount } from '../../players/roster'
import styles from './PlayersPage.module.css'

const TABS = ['players', 'teams'] as const
/** The quick picks for how many players: most tables. "Add a player" goes beyond. */
const COUNTS = Array.from({ length: 10 }, (_, index) => index + 2)
type Tab = (typeof TABS)[number]

/**
 * Everyone at the table, set up once for the evening: names and colours on
 * the first tab, teams on the second. Every game starts from this list.
 */
export function PlayersPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const tab: Tab = params.get('tab') === 'teams' ? 'teams' : 'players'
  const roster = useRoster(2)
  // Opened from a link inside the app: go back there. Opened directly: go home.
  const leave = () => (location.key === 'default' ? navigate('/') : navigate(-1))

  return (
    <ScreenLayout
      header={<StepHeader title={t('roster.title')} onBack={leave} />}
      footer={<Button onClick={leave}>{t('roster.done')}</Button>}
    >
      <div className={styles.tabs} role="tablist" aria-label={t('roster.title')}>
        {TABS.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`roster-tab-${id}`}
            aria-controls={`roster-panel-${id}`}
            aria-selected={tab === id}
            className={styles.tab}
            onClick={() => setParams(id === 'teams' ? { tab: id } : {}, { replace: true })}
          >
            {t(`roster.tabs.${id}`)}
            <span className={styles.count}>
              {id === 'players' ? roster.players.length : roster.teams.length}
            </span>
          </button>
        ))}
      </div>
      <div
        className={styles.panel}
        role="tabpanel"
        id={`roster-panel-${tab}`}
        aria-labelledby={`roster-tab-${tab}`}
      >
        {tab === 'players' ? (
          <>
            <SettingsSection title={t('roster.count')}>
              <OptionGroup
                label={t('roster.count')}
                value={roster.players.length}
                options={COUNTS.map((count) => ({ value: count, label: String(count) }))}
                onChange={(count) => setRoster(setPlayerCount(roster, count))}
              />
            </SettingsSection>
            <PlayerList minPlayers={2} maxPlayers={MAX_PLAYERS} lead={t('roster.playersLead')} />
            <StartOver />
          </>
        ) : (
          <TeamsEditor roster={roster} />
        )}
      </div>
    </ScreenLayout>
  )
}

/** A new group at the table: clears every name and team, after one confirm step. */
function StartOver() {
  const { t } = useTranslation()
  const [confirming, setConfirming] = useState(false)

  if (!confirming) {
    return (
      <Button variant="ghost" onClick={() => setConfirming(true)}>
        {t('roster.startOver')}
      </Button>
    )
  }
  return (
    <div className={styles.confirm}>
      <p>{t('roster.confirm')}</p>
      <div className={styles.actions}>
        <Button variant="secondary" onClick={() => setConfirming(false)}>
          {t('roster.keep')}
        </Button>
        <Button
          className={styles.danger}
          onClick={() => {
            setRoster(DEFAULT_ROSTER)
            setConfirming(false)
          }}
        >
          {t('roster.clear')}
        </Button>
      </div>
    </div>
  )
}
