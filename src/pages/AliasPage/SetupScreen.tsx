import type { CSSProperties, ReactNode } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { GameIntro } from '../../components/GameIntro/GameIntro'
import { HowToPlay } from '../../components/HowToPlay/HowToPlay'
import { Icon } from '../../components/Icon/Icon'
import { OptionGroup } from '../../components/OptionGroup/OptionGroup'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { SettingsSection } from '../../components/SettingsSection/SettingsSection'
import { StepHeader } from '../../components/StepHeader/StepHeader'
import { Toggle } from '../../components/Toggle/Toggle'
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
const RULES = ['teams', 'allowed', 'swipe', 'lastWord', 'buttons', 'end'] as const

interface SetupScreenProps {
  alias: Alias
  /** The home step: the game's title, and for Crocodile its mode picker. */
  intro: ReactNode
  rules: ReactNode
}

/** Home with the rules, then teams, then settings. */
export function SetupScreen({ alias, intro, rules }: SetupScreenProps) {
  const { t } = useTranslation()
  const { step } = alias
  const index = STEPS.indexOf(step)

  return (
    <ScreenLayout
      width={step === 'settings' ? 'columns' : 'column'}
      aside={step === 'home' && rules}
      header={
        step !== 'home' && (
          <StepHeader
            title={step === 'teams' ? t('alias.teams.title') : t('alias.settings.title')}
            step={{ current: index, total: 2 }}
            onBack={() => alias.goTo(STEPS[index - 1] ?? 'home')}
          />
        )
      }
      footer={
        step === 'settings' ? (
          <Button onClick={alias.start}>{t('alias.settings.start')}</Button>
        ) : (
          <Button onClick={() => alias.goTo(STEPS[index + 1] ?? 'home')}>
            {step === 'home' ? t('ui.newGame') : t('ui.next')}
          </Button>
        )
      }
    >
      {step === 'home' && intro}
      {step === 'teams' && <TeamsStep alias={alias} />}
      {step === 'settings' && <SettingsStep alias={alias} />}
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

export function AliasRules() {
  return (
    <HowToPlay
      steps={RULES.map((rule) => ({
        text: <Trans i18nKey={`alias.rules.${rule}`} components={{ b: <strong /> }} />,
      }))}
    />
  )
}

function TeamsStep({ alias }: { alias: Alias }) {
  const { t } = useTranslation()
  const { teams } = alias

  return (
    <>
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

function SettingsStep({ alias }: { alias: Alias }) {
  const { t } = useTranslation()
  const { settings } = alias
  const toggles = [
    'penalty',
    'lastWordForAll',
    'sound',
  ] as const satisfies readonly (keyof Settings)[]

  return (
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
  )
}
