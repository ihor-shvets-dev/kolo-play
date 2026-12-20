import type { CSSProperties, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '../../components/Button/Button'
import { useRoster } from '../../components/PlayerList/usePlayers'
import { hasTeams } from '../../players/roster'
import { GameIntro } from '../../components/GameIntro/GameIntro'
import { Icon } from '../../components/Icon/Icon'
import { OptionGroup } from '../../components/OptionGroup/OptionGroup'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { SettingsSection } from '../../components/SettingsSection/SettingsSection'
import { StepHeader } from '../../components/StepHeader/StepHeader'
import { Toggle } from '../../components/Toggle/Toggle'
import { useSplitSettings, type SplitSettings } from '../../hooks/useSplitSettings'
import {
  DIFFICULTIES,
  DURATIONS,
  MAX_NAME_LENGTH,
  MAX_TEAMS,
  MIN_TEAMS,
  TARGETS,
  type Settings,
} from '../../games/alias/alias'
import type { SetupStep } from '../../games/alias/storage'
import styles from './AliasPage.module.css'
import { teamColor } from './teamColor'
import type { Alias } from './useAlias'

const STEPS: readonly SetupStep[] = ['home', 'teams', 'settings']

interface SetupScreenProps {
  alias: Alias
  /** The home step: the game's title, and for Crocodile its mode picker. */
  intro: ReactNode
}

/** Home, then teams, then settings. */
export function SetupScreen({ alias, intro }: SetupScreenProps) {
  const { t } = useTranslation()
  const { step } = alias
  const index = STEPS.indexOf(step)
  const split = useSplitSettings()
  const onSecond = step === 'settings' && split.separate && split.showSecond
  const goTo = (next: SetupStep) => {
    split.close()
    alias.goTo(next)
  }

  return (
    <ScreenLayout
      width={step === 'settings' ? 'columns' : 'column'}
      header={
        step !== 'home' && (
          <StepHeader
            title={step === 'teams' ? t('alias.teams.title') : t('ui.settings')}
            step={{ current: onSecond ? 3 : index, total: split.separate ? 3 : 2 }}
            onBack={onSecond ? split.close : () => goTo(STEPS[index - 1] ?? 'home')}
          />
        )
      }
      footer={
        step === 'settings' && split.showSecond ? (
          <Button onClick={alias.start}>{t('alias.settings.start')}</Button>
        ) : step === 'settings' ? (
          <Button onClick={split.open}>{t('ui.next')}</Button>
        ) : (
          <Button onClick={() => goTo(STEPS[index + 1] ?? 'home')}>
            {step === 'home' ? t('ui.newGame') : t('ui.next')}
          </Button>
        )
      }
    >
      {step === 'home' && intro}
      {step === 'teams' && <TeamsStep alias={alias} />}
      {step === 'settings' && <SettingsStep alias={alias} show={split} />}
    </ScreenLayout>
  )
}

export function AliasIntro() {
  const { t } = useTranslation()
  return (
    <>
      <GameIntro
        art={
          <span className={styles.demo}>
            <span />
          </span>
        }
        title={t('games.alias.name')}
        tagline={t('alias.tagline')}
      />
    </>
  )
}

function TeamsStep({ alias }: { alias: Alias }) {
  const { t } = useTranslation()
  const { teams } = alias
  const roster = useRoster()

  return (
    <>
      {hasTeams(roster) ? (
        <Button variant="secondary" onClick={() => alias.takeSavedTeams(roster)}>
          {t('alias.teams.fromPlayers', { count: roster.teams.length })}
        </Button>
      ) : (
        <Link className={styles.playersLink} to="/players?tab=teams">
          {t('alias.teams.splitPlayers')}
        </Link>
      )}
      <ul className={styles.teamList}>
        {teams.map((team, index) => {
          const number = index + 1
          return (
            <li
              key={index}
              className={styles.teamRow}
              style={{ '--team': teamColor(team.color) } as CSSProperties}
            >
              <span className={styles.dot} aria-hidden="true" />
              <input
                className={styles.teamInput}
                value={team.name}
                maxLength={MAX_NAME_LENGTH}
                autoComplete="off"
                placeholder={t('alias.teams.placeholder', { number })}
                aria-label={t('alias.teams.label', { number })}
                onChange={(event) => alias.renameTeam(index, event.target.value)}
              />
              {team.members && team.members.length > 0 && (
                <p className={styles.members}>{team.members.join(', ')}</p>
              )}
              <button
                type="button"
                className={styles.miniButton}
                aria-label={t('alias.teams.random', { number })}
                onClick={() => alias.rollTeamName(index)}
              >
                <Icon name="dice" />
              </button>
              <button
                type="button"
                className={styles.miniButton}
                aria-label={t('alias.teams.remove', { number })}
                disabled={teams.length <= MIN_TEAMS}
                onClick={() => alias.removeTeam(index)}
              >
                <Icon name="close" />
              </button>
            </li>
          )
        })}
      </ul>
      <button
        type="button"
        className={styles.addButton}
        disabled={teams.length >= MAX_TEAMS}
        onClick={alias.addTeam}
      >
        + {t('alias.teams.add')}
      </button>
      <p className={styles.hint}>
        {teams.length >= MAX_TEAMS ? t('alias.teams.full') : t('alias.teams.hint')}
      </p>
    </>
  )
}

/** Words and time first, then points and rules: one screen on desktop, two steps on a phone. */
function SettingsStep({ alias, show }: { alias: Alias; show: SplitSettings }) {
  const { t } = useTranslation()
  const { settings } = alias
  const toggles = ['penalty', 'lastWordForAll'] as const satisfies readonly (keyof Settings)[]

  return (
    <>
      {show.showFirst && (
        <>
          <SettingsSection title={t('alias.settings.difficulty')}>
            <OptionGroup
              label={t('alias.settings.difficulty')}
              value={settings.difficulty}
              options={DIFFICULTIES.map((difficulty) => ({
                value: difficulty,
                label: t(`${alias.config.text.difficulties}.${difficulty}.name`),
                note: t(`${alias.config.text.difficulties}.${difficulty}.example`),
              }))}
              onChange={(difficulty) => alias.updateSettings({ difficulty })}
            />
          </SettingsSection>

          <SettingsSection title={t('alias.settings.duration')}>
            <OptionGroup
              label={t('alias.settings.duration')}
              value={settings.duration}
              options={DURATIONS.map((seconds) => ({
                value: seconds,
                label: t('alias.settings.seconds', { seconds }),
              }))}
              onChange={(duration) => alias.updateSettings({ duration })}
            />
          </SettingsSection>
        </>
      )}
      {show.showSecond && (
        <>
          <SettingsSection title={t('alias.settings.target')}>
            <OptionGroup
              label={t('alias.settings.target')}
              value={settings.target}
              options={TARGETS.map((target) => ({ value: target, label: String(target) }))}
              onChange={(target) => alias.updateSettings({ target })}
            />
          </SettingsSection>

          <SettingsSection title={t('alias.settings.rulesTitle')}>
            {toggles.map((key) => (
              <Toggle
                key={key}
                label={t(`alias.settings.${key}.name`)}
                note={
                  key === 'lastWordForAll'
                    ? t(alias.config.text.lastWordForAll)
                    : t(`alias.settings.${key}.note`)
                }
                checked={settings[key]}
                onChange={(checked) => alias.updateSettings({ [key]: checked })}
              />
            ))}
          </SettingsSection>
        </>
      )}
    </>
  )
}
