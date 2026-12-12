import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '../../components/Icon/Icon'
import { GROUP_EMOJI, GROUPS } from '../../games/whos-first/categories/bank'
import type { SetupStep } from '../../games/whos-first/storage'
import {
  categoriesIn,
  clampTarget,
  lettersFor,
  MAX_PLAYERS,
  MAX_TARGET,
  MIN_PLAYERS,
  MIN_TARGET,
  TARGET_PRESETS,
  toggleGroup,
  type SetupError,
} from '../../games/whos-first/whosFirst'
import { playerColor } from './playerColor'
import type { WhosFirst } from './useWhosFirst'
import styles from './WhosFirstPage.module.css'

const STEPS: readonly SetupStep[] = ['home', 'players', 'settings']
const RULES = ['letter', 'category', 'first', 'stuck', 'win'] as const

/** Home with the rules, then players, then settings. */
export function SetupScreen({ whosFirst }: { whosFirst: WhosFirst }) {
  const { t } = useTranslation()
  const [error, setError] = useState<SetupError | null>(null)
  const { step } = whosFirst
  const index = STEPS.indexOf(step)

  const goTo = (next: SetupStep) => {
    setError(null)
    whosFirst.goTo(next)
  }

  const goForward = () => {
    if (step === 'players') {
      const nameError = whosFirst.checkNames()
      if (nameError) return setError(nameError)
    }
    if (step !== 'settings') return goTo(STEPS[index + 1] ?? 'home')
    const startError = whosFirst.start()
    setError(startError)
    if (startError === 'duplicateNames') whosFirst.goTo('players')
  }

  return (
    <section className={styles.screen}>
      <div className={styles.scroll}>
        {step !== 'home' && (
          <div className={styles.stepHeader}>
            <button
              type="button"
              className={styles.iconButton}
              aria-label={t('whosFirst.back')}
              onClick={() => goTo(STEPS[index - 1] ?? 'home')}
            >
              <Icon name="back" />
            </button>
            <span className={styles.stepDots} aria-hidden="true">
              <span className={styles.on} />
              <span className={step === 'settings' ? styles.on : undefined} />
            </span>
            <span className={styles.muted}>{t('whosFirst.stepCount', { current: index })}</span>
          </div>
        )}
        {step === 'home' && <HomeStep />}
        {step === 'players' && <PlayersStep whosFirst={whosFirst} onEdit={() => setError(null)} />}
        {step === 'settings' && (
          <SettingsStep whosFirst={whosFirst} onEdit={() => setError(null)} />
        )}
      </div>

      <div className={styles.footer}>
        {step === 'settings' && <Summary whosFirst={whosFirst} />}
        {error && (
          <p className={styles.error} role="alert">
            {t(`whosFirst.errors.${error}`)}
          </p>
        )}
        <button type="button" className={styles.primary} onClick={goForward}>
          {step === 'home'
            ? t('whosFirst.newGame')
            : step === 'players'
              ? t('whosFirst.next')
              : t('whosFirst.settings.start')}
        </button>
      </div>
    </section>
  )
}

function HomeStep() {
  const { t } = useTranslation()
  return (
    <>
      <div className={styles.logoCards} aria-hidden="true">
        <span className={styles.miniLetter}>{t('whosFirst.game.letter').charAt(0)}</span>
        <span className={styles.miniCategory}>🍳</span>
      </div>
      <h1 className={styles.logo}>
        {t('games.whos-first.name')}
        <span className={styles.logoMark}>?</span>
      </h1>
      <p className={styles.tagline}>{t('whosFirst.tagline')}</p>
      <details className={styles.rules}>
        <summary className={styles.rulesTitle}>{t('whosFirst.howToPlay')}</summary>
        <ol className={styles.ruleList}>
          {RULES.map((rule) => (
            <li key={rule}>
              <strong>{t(`whosFirst.rules.${rule}.title`)}</strong>
              <span>{t(`whosFirst.rules.${rule}.text`)}</span>
            </li>
          ))}
        </ol>
      </details>
    </>
  )
}

function PlayersStep({ whosFirst, onEdit }: { whosFirst: WhosFirst; onEdit: () => void }) {
  const { t } = useTranslation()
  const names = whosFirst.settings.playerNames
  const setNames = (playerNames: string[]) => {
    onEdit()
    whosFirst.updateSettings({ playerNames })
  }

  return (
    <>
      <h1 className={styles.title}>{t('whosFirst.players.title')}</h1>
      <p className={styles.muted}>{t('whosFirst.players.lead')}</p>
      <ul className={styles.nameList}>
        {names.map((name, index) => {
          const number = index + 1
          return (
            <li key={index} className={styles.nameRow}>
              <span
                className={styles.nameNumber}
                style={{ color: playerColor(index) }}
                aria-hidden="true"
              >
                {number}
              </span>
              <input
                className={styles.nameInput}
                value={name}
                maxLength={20}
                autoComplete="off"
                placeholder={t('whosFirst.players.placeholder', { number })}
                aria-label={t('whosFirst.players.label', { number })}
                onChange={(event) =>
                  setNames(names.map((current, i) => (i === index ? event.target.value : current)))
                }
              />
              {names.length > MIN_PLAYERS && (
                <button
                  type="button"
                  className={styles.iconButton}
                  aria-label={t('whosFirst.players.remove', { number })}
                  onClick={() => setNames(names.filter((_, i) => i !== index))}
                >
                  <Icon name="close" size={20} />
                </button>
              )}
            </li>
          )
        })}
      </ul>
      {names.length < MAX_PLAYERS && (
        <button type="button" className={styles.addButton} onClick={() => setNames([...names, ''])}>
          + {t('whosFirst.players.add')}
        </button>
      )}
    </>
  )
}

function SettingsStep({ whosFirst, onEdit }: { whosFirst: WhosFirst; onEdit: () => void }) {
  const { t } = useTranslation()
  const { settings, alphabet } = whosFirst
  const letters = lettersFor(alphabet, true).sort((a, b) => a.localeCompare(b))
  const allGroups = settings.groups.length === GROUPS.length
  const setTarget = (value: number) => whosFirst.updateSettings({ target: clampTarget(value) })

  return (
    <>
      <h1 className={styles.title}>{t('whosFirst.settings.title')}</h1>

      <section className={styles.panel} aria-labelledby="first-target">
        <h2 className={styles.panelTitle} id="first-target">
          {t('whosFirst.settings.target')}
        </h2>
        <div className={styles.stepper}>
          <button
            type="button"
            className={styles.stepperButton}
            aria-label={t('whosFirst.settings.fewer')}
            disabled={settings.target <= MIN_TARGET}
            onClick={() => setTarget(settings.target - 1)}
          >
            <Icon name="minus" />
          </button>
          <output className={styles.stepperValue} aria-live="polite">
            {settings.target}
          </output>
          <button
            type="button"
            className={styles.stepperButton}
            aria-label={t('whosFirst.settings.more')}
            disabled={settings.target >= MAX_TARGET}
            onClick={() => setTarget(settings.target + 1)}
          >
            <Icon name="plus" />
          </button>
        </div>
        <div className={styles.presets}>
          {TARGET_PRESETS.map((value) => (
            <button
              key={value}
              type="button"
              className={styles.preset}
              aria-pressed={settings.target === value}
              onClick={() => setTarget(value)}
            >
              {value}
            </button>
          ))}
        </div>
      </section>

      <section className={styles.panel} aria-labelledby="first-letters">
        <h2 className={styles.panelTitle} id="first-letters">
          <span>{t('whosFirst.settings.letters')}</span>
          <span>
            {t('whosFirst.settings.letterCount', {
              count: lettersFor(alphabet, settings.hardLetters).length,
            })}
          </span>
        </h2>
        <div className={styles.toggle}>
          <label htmlFor="first-hard" className={styles.toggleText}>
            <strong>{t('whosFirst.settings.hardLetters')}</strong>
            <span>
              {t('whosFirst.settings.hardLettersNote', { letters: alphabet.hard.join(', ') })}
            </span>
          </label>
          <input
            id="first-hard"
            type="checkbox"
            className={styles.switch}
            checked={settings.hardLetters}
            onChange={(event) => whosFirst.updateSettings({ hardLetters: event.target.checked })}
          />
        </div>
        <p className={styles.letters} aria-hidden="true">
          {letters.map((letter) => {
            const hard = alphabet.hard.includes(letter)
            const className = hard
              ? `${styles.letterTile} ${styles.hard} ${settings.hardLetters ? '' : styles.off}`
              : styles.letterTile
            return (
              <span key={letter} className={className}>
                {letter}
              </span>
            )
          })}
        </p>
      </section>

      <section className={styles.panel} aria-labelledby="first-groups">
        <h2 className={styles.panelTitle} id="first-groups">
          <span>{t('whosFirst.settings.groups')}</span>
          <button
            type="button"
            className={styles.textButton}
            onClick={() => {
              onEdit()
              whosFirst.updateSettings({ groups: allGroups ? [] : [...GROUPS] })
            }}
          >
            {allGroups ? t('whosFirst.settings.clearAll') : t('whosFirst.settings.selectAll')}
          </button>
        </h2>
        <div className={styles.groups}>
          {GROUPS.map((group) => (
            <button
              key={group}
              type="button"
              className={styles.group}
              aria-pressed={settings.groups.includes(group)}
              onClick={() => {
                onEdit()
                whosFirst.updateSettings({ groups: toggleGroup(settings.groups, group) })
              }}
            >
              <span className={styles.groupEmoji} aria-hidden="true">
                {GROUP_EMOJI[group]}
              </span>
              <span>
                <strong>{t(`whosFirst.groups.${group}`)}</strong>
                <small>
                  {t('whosFirst.settings.categoryCount', { count: categoriesIn([group]).length })}
                </small>
              </span>
            </button>
          ))}
        </div>
      </section>
    </>
  )
}

function Summary({ whosFirst }: { whosFirst: WhosFirst }) {
  const { t } = useTranslation()
  const { settings, alphabet } = whosFirst
  return (
    <p className={styles.summary}>
      {t('whosFirst.settings.summary', {
        target: settings.target,
        letters: lettersFor(alphabet, settings.hardLetters).length,
        categories: categoriesIn(settings.groups).length,
      })}
    </p>
  )
}
