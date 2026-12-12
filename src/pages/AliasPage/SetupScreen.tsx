import type { CSSProperties } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Icon } from '../../components/Icon/Icon'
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

/** Home with the rules, then teams, then settings. */
export function SetupScreen({ alias }: { alias: Alias }) {
  const { t } = useTranslation()
  const { step } = alias
  const index = STEPS.indexOf(step)

  return (
    <section className={styles.screen}>
      <div className={styles.scroll}>
        {step !== 'home' && (
          <div className={styles.stepHeader}>
            <button
              type="button"
              className={styles.iconButton}
              aria-label={t('alias.back')}
              onClick={() => alias.goTo(STEPS[index - 1] ?? 'home')}
            >
              <Icon name="back" />
            </button>
            <h1 className={styles.stepTitle}>
              {step === 'teams' ? t('alias.teams.title') : t('alias.settings.title')}
            </h1>
          </div>
        )}
        {step === 'home' && <HomeStep />}
        {step === 'teams' && <TeamsStep alias={alias} />}
        {step === 'settings' && <SettingsStep alias={alias} />}
      </div>

      <div className={styles.footer}>
        {step === 'settings' ? (
          <button type="button" className={styles.primary} onClick={alias.start}>
            {t('alias.settings.start')}
          </button>
        ) : (
          <button
            type="button"
            className={styles.primary}
            onClick={() => alias.goTo(STEPS[index + 1] ?? 'home')}
          >
            {step === 'home' ? t('alias.newGame') : t('alias.next')}
          </button>
        )}
      </div>
    </section>
  )
}

function HomeStep() {
  const { t } = useTranslation()
  return (
    <>
      <div className={styles.demo} aria-hidden="true">
        <span />
      </div>
      <h1 className={styles.logo}>{t('games.alias.name')}</h1>
      <p className={styles.tagline}>{t('alias.tagline')}</p>
      <details className={styles.rules}>
        <summary className={styles.rulesTitle}>{t('alias.howToPlay')}</summary>
        {RULES.map((rule) => (
          <p key={rule}>
            <Trans i18nKey={`alias.rules.${rule}`} components={{ b: <strong /> }} />
          </p>
        ))}
      </details>
    </>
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
      <h2 className={styles.sectionTitle} id="alias-difficulty">
        {t('alias.settings.difficulty')}
      </h2>
      <fieldset className={styles.options} aria-labelledby="alias-difficulty">
        {DIFFICULTIES.map((difficulty) => (
          <button
            key={difficulty}
            type="button"
            className={styles.option}
            aria-pressed={settings.difficulty === difficulty}
            onClick={() => alias.updateSettings({ difficulty })}
          >
            <strong>{t(`alias.settings.difficulties.${difficulty}.name`)}</strong>
            <span>{t(`alias.settings.difficulties.${difficulty}.example`)}</span>
          </button>
        ))}
      </fieldset>

      <Segmented
        id="alias-duration"
        title={t('alias.settings.duration')}
        values={DURATIONS}
        selected={settings.duration}
        format={(seconds) => t('alias.settings.seconds', { seconds })}
        onSelect={(duration) => alias.updateSettings({ duration })}
      />
      <Segmented
        id="alias-target"
        title={t('alias.settings.target')}
        values={TARGETS}
        selected={settings.target}
        format={String}
        onSelect={(target) => alias.updateSettings({ target })}
      />

      <h2 className={styles.sectionTitle}>{t('alias.settings.rulesTitle')}</h2>
      <div className={styles.toggles}>
        {toggles.map((key) => (
          <div key={key} className={styles.toggle}>
            <label htmlFor={`alias-${key}`} className={styles.toggleText}>
              <strong>{t(`alias.settings.${key}.name`)}</strong>
              <span id={`alias-${key}-note`}>{t(`alias.settings.${key}.note`)}</span>
            </label>
            <input
              id={`alias-${key}`}
              type="checkbox"
              className={styles.switch}
              aria-describedby={`alias-${key}-note`}
              checked={settings[key]}
              onChange={(event) => alias.updateSettings({ [key]: event.target.checked })}
            />
          </div>
        ))}
      </div>
    </>
  )
}

interface SegmentedProps {
  id: string
  title: string
  values: readonly number[]
  selected: number
  format: (value: number) => string
  onSelect: (value: number) => void
}

function Segmented({ id, title, values, selected, format, onSelect }: SegmentedProps) {
  return (
    <>
      <h2 className={styles.sectionTitle} id={id}>
        {title}
      </h2>
      <fieldset className={styles.segmented} aria-labelledby={id}>
        {values.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={value === selected}
            onClick={() => onSelect(value)}
          >
            {format(value)}
          </button>
        ))}
      </fieldset>
    </>
  )
}
