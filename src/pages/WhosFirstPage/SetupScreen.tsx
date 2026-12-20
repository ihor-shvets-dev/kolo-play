import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { CategoryPicker } from '../../components/CategoryPicker/CategoryPicker'
import { FormError } from '../../components/FormError/FormError'
import { GameIntro } from '../../components/GameIntro/GameIntro'
import { PlayerList } from '../../components/PlayerList/PlayerList'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { SettingsSection } from '../../components/SettingsSection/SettingsSection'
import { StepHeader } from '../../components/StepHeader/StepHeader'
import { Stepper } from '../../components/Stepper/Stepper'
import { Toggle } from '../../components/Toggle/Toggle'
import { useSplitSettings, type SplitSettings } from '../../hooks/useSplitSettings'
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

/** Home, then players, then settings. */
export function SetupScreen({ whosFirst }: { whosFirst: WhosFirst }) {
  const { t } = useTranslation()
  const [error, setError] = useState<SetupError | null>(null)
  const { step } = whosFirst
  const index = STEPS.indexOf(step)
  const split = useSplitSettings()
  const onCategories = step === 'settings' && split.separate && split.showSecond
  const lastStep = step === 'settings' && split.showSecond

  const errorText = (code: SetupError) =>
    code === 'noGroups'
      ? t('whosFirst.errors.noGroups')
      : t(`players.errors.${code}`, { max: MAX_PLAYERS })

  const goTo = (next: SetupStep) => {
    setError(null)
    split.close()
    whosFirst.goTo(next)
  }

  const goForward = () => {
    if (step === 'players') {
      const nameError = whosFirst.checkNames()
      if (nameError) return setError(nameError)
    }
    if (step !== 'settings') return goTo(STEPS[index + 1] ?? 'home')
    if (!lastStep) return split.open()
    const startError = whosFirst.start()
    setError(startError)
    if (startError && startError !== 'noGroups') goTo('players')
  }

  return (
    <ScreenLayout
      width={step === 'settings' ? 'wide' : 'column'}
      header={
        step !== 'home' && (
          <StepHeader
            title={
              step === 'players'
                ? t('ui.players')
                : onCategories
                  ? t('ui.categories')
                  : t('ui.settings')
            }
            step={{
              current: onCategories ? 3 : index,
              total: split.separate ? 3 : 2,
            }}
            onBack={() => (onCategories ? split.close() : goTo(STEPS[index - 1] ?? 'home'))}
          />
        )
      }
      footer={
        <>
          {lastStep && <Summary whosFirst={whosFirst} />}
          {error && <FormError>{errorText(error)}</FormError>}
          <Button onClick={goForward}>
            {step === 'home'
              ? t('ui.newGame')
              : lastStep
                ? t('whosFirst.settings.start')
                : t('ui.next')}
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
      {step === 'settings' && (
        <SettingsStep whosFirst={whosFirst} show={split} onEdit={() => setError(null)} />
      )}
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

interface SettingsStepProps {
  whosFirst: WhosFirst
  show: SplitSettings
  onEdit: () => void
}

function SettingsStep({ whosFirst, show, onEdit }: SettingsStepProps) {
  const { t } = useTranslation()
  const { settings, alphabet } = whosFirst
  const letters = lettersFor(alphabet, true).sort((a, b) => a.localeCompare(b))

  return (
    <div className={styles.settings}>
      {show.showFirst && (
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
      )}

      {show.showSecond && (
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
      )}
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
