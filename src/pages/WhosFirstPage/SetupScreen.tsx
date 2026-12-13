import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { CategoryPicker } from '../../components/CategoryPicker/CategoryPicker'
import { FormError } from '../../components/FormError/FormError'
import { GameIntro } from '../../components/GameIntro/GameIntro'
import { HowToPlay } from '../../components/HowToPlay/HowToPlay'
import { PlayerList } from '../../components/PlayerList/PlayerList'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { SettingsSection } from '../../components/SettingsSection/SettingsSection'
import { StepHeader } from '../../components/StepHeader/StepHeader'
import { Stepper } from '../../components/Stepper/Stepper'
import { Toggle } from '../../components/Toggle/Toggle'
import { GROUP_EMOJI, GROUPS } from '../../games/whos-first/categories/bank'
import type { SetupStep } from '../../games/whos-first/storage'
import {
  categoriesIn,
  lettersFor,
  MAX_PLAYERS,
  MAX_TARGET,
  MIN_PLAYERS,
  MIN_TARGET,
  TARGET_PRESETS,
  type SetupError,
} from '../../games/whos-first/whosFirst'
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

  const errorText = (code: SetupError) =>
    code === 'noGroups'
      ? t('whosFirst.errors.noGroups')
      : t(`players.errors.${code}`, { max: MAX_PLAYERS })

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
    if (startError && startError !== 'noGroups') whosFirst.goTo('players')
  }

  return (
    <ScreenLayout
      width={step === 'settings' ? 'wide' : 'column'}
      aside={step === 'home' && <Rules />}
      header={
        step !== 'home' && (
          <StepHeader
            title={step === 'players' ? t('ui.players') : t('whosFirst.settings.title')}
            step={{ current: index, total: 2 }}
            onBack={() => goTo(STEPS[index - 1] ?? 'home')}
          />
        )
      }
      footer={
        <>
          {step === 'settings' && <Summary whosFirst={whosFirst} />}
          {error && <FormError>{errorText(error)}</FormError>}
          <Button onClick={goForward}>
            {step === 'home'
              ? t('ui.newGame')
              : step === 'players'
                ? t('ui.next')
                : t('whosFirst.settings.start')}
          </Button>
        </>
      }
    >
      {step === 'home' && <HomeStep />}
      {step === 'players' && (
        <PlayerList
          minPlayers={MIN_PLAYERS}
          maxPlayers={MAX_PLAYERS}
          onEdit={() => setError(null)}
        />
      )}
      {step === 'settings' && <SettingsStep whosFirst={whosFirst} onEdit={() => setError(null)} />}
    </ScreenLayout>
  )
}

function HomeStep() {
  const { t } = useTranslation()
  return (
    <>
      <GameIntro
        art={
          <span className={styles.logoCards}>
            <span className={styles.miniLetter}>{t('whosFirst.game.letter').charAt(0)}</span>
            <span className={styles.miniCategory}>🍳</span>
          </span>
        }
        title={
          <>
            {t('games.whos-first.name')}
            <span className={styles.logoMark}>?</span>
          </>
        }
        tagline={t('whosFirst.tagline')}
      />
    </>
  )
}

function Rules() {
  const { t } = useTranslation()
  return (
    <HowToPlay
      steps={RULES.map((rule) => ({
        title: t(`whosFirst.rules.${rule}.title`),
        text: t(`whosFirst.rules.${rule}.text`),
      }))}
    />
  )
}

function SettingsStep({ whosFirst, onEdit }: { whosFirst: WhosFirst; onEdit: () => void }) {
  const { t } = useTranslation()
  const { settings, alphabet } = whosFirst
  const letters = lettersFor(alphabet, true).sort((a, b) => a.localeCompare(b))

  return (
    <div className={styles.settings}>
      <div className={styles.settingsColumn}>
        <SettingsSection title={t('whosFirst.settings.target')}>
          <Stepper
            label={t('whosFirst.settings.target')}
            value={settings.target}
            min={MIN_TARGET}
            max={MAX_TARGET}
            presets={TARGET_PRESETS}
            onChange={(target) => whosFirst.updateSettings({ target })}
          />
        </SettingsSection>

        <SettingsSection
          title={t('whosFirst.settings.letters')}
          aside={t('whosFirst.settings.letterCount', {
            count: lettersFor(alphabet, settings.hardLetters).length,
          })}
        >
          <Toggle
            label={t('whosFirst.settings.hardLetters')}
            note={t('whosFirst.settings.hardLettersNote', { letters: alphabet.hard.join(', ') })}
            checked={settings.hardLetters}
            onChange={(hardLetters) => whosFirst.updateSettings({ hardLetters })}
          />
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
        </SettingsSection>
      </div>

      <CategoryPicker
        title={t('whosFirst.settings.groups')}
        items={GROUPS.map((group) => ({
          id: group,
          name: t(`whosFirst.groups.${group}`),
          emoji: GROUP_EMOJI[group],
        }))}
        selected={settings.groups}
        onChange={(groups) => {
          onEdit()
          whosFirst.updateSettings({ groups })
        }}
      />
    </div>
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
