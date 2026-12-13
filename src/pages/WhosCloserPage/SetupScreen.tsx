import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { CategoryPicker } from '../../components/CategoryPicker/CategoryPicker'
import { FormError } from '../../components/FormError/FormError'
import { GameIntro } from '../../components/GameIntro/GameIntro'
import { HowToPlay } from '../../components/HowToPlay/HowToPlay'
import { ModePicker } from '../../components/ModePicker/ModePicker'
import { PlayerList } from '../../components/PlayerList/PlayerList'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { SettingsSection } from '../../components/SettingsSection/SettingsSection'
import { StepHeader } from '../../components/StepHeader/StepHeader'
import { Stepper } from '../../components/Stepper/Stepper'
import { TextField } from '../../components/TextField/TextField'
import { Toggle } from '../../components/Toggle/Toggle'
import { CATEGORIES, CATEGORY_EMOJI } from '../../games/whos-closer/questions/bank'
import type { SetupStep } from '../../games/whos-closer/storage'
import {
  MAX_PLAYERS,
  MAX_TARGET,
  MIN_PLAYERS,
  MIN_TARGET,
  toggleCategory,
  type SetupError,
} from '../../games/whos-closer/whosCloser'
import type { WhosCloser } from './useWhosCloser'
import styles from './WhosCloserPage.module.css'

const STEPS: readonly SetupStep[] = ['home', 'players', 'settings']
const MODES = [
  { value: 'closest', emoji: '🎯' },
  { value: 'moreLess', emoji: '↕️' },
] as const
const TARGET_PRESETS = [5, 10, 15, 20] as const

/** The setup steps: mode and rules, players, then the game settings with the categories. */
export function SetupScreen({ game }: { game: WhosCloser }) {
  const { t } = useTranslation()
  const [error, setError] = useState<SetupError | null>(null)
  const { step, settings } = game
  const isTeams = settings.mode === 'moreLess'
  const index = STEPS.indexOf(step)

  const errorText = (code: SetupError) =>
    code === 'noCategories'
      ? t('whosCloser.errors.noCategories')
      : isTeams
        ? t('whosCloser.errors.duplicateTeams')
        : t(`players.errors.${code}`, { max: MAX_PLAYERS })

  const goTo = (next: SetupStep) => {
    setError(null)
    game.goTo(next)
  }

  const goForward = () => {
    if (step === 'players') {
      const nameError = game.checkNames()
      if (nameError) return setError(nameError)
    }
    if (step === 'settings') {
      const startError = game.start()
      if (startError) {
        setError(startError)
        if (startError !== 'noCategories') game.goTo('players')
      }
      return
    }
    goTo(STEPS[index + 1] ?? 'home')
  }

  const title =
    step === 'players'
      ? isTeams
        ? t('whosCloser.teams.title')
        : t('whosCloser.players.title')
      : t('whosCloser.options.title')

  return (
    <ScreenLayout
      width={step === 'settings' ? 'wide' : 'column'}
      aside={step === 'home' && <Rules game={game} />}
      header={
        step !== 'home' && (
          <StepHeader
            title={title}
            step={{ current: index, total: 2 }}
            onBack={() => goTo(STEPS[index - 1] ?? 'home')}
          />
        )
      }
      footer={
        <>
          {error && <FormError>{errorText(error)}</FormError>}
          <Button onClick={goForward}>
            {step === 'home'
              ? t('ui.newGame')
              : step === 'settings'
                ? t('whosCloser.options.start')
                : t('ui.next')}
          </Button>
        </>
      }
    >
      {step === 'home' && <HomeStep game={game} />}
      {step === 'players' && <PlayersStep game={game} onEdit={() => setError(null)} />}
      {step === 'settings' && <SettingsStep game={game} onEdit={() => setError(null)} />}
    </ScreenLayout>
  )
}

function HomeStep({ game }: { game: WhosCloser }) {
  const { t } = useTranslation()
  return (
    <>
      <GameIntro
        title={
          <>
            {t('games.whos-closer.name')}
            <span className={styles.logoMark} aria-hidden="true">
              ?
            </span>
          </>
        }
        tagline={t('whosCloser.tagline')}
      />

      <ModePicker
        label={t('whosCloser.modeLabel')}
        value={game.settings.mode}
        modes={MODES.map(({ value, emoji }) => ({
          value,
          emoji,
          title: t(`whosCloser.modes.${value}.name`),
          description: t(`whosCloser.modes.${value}.description`),
        }))}
        onChange={(mode) => game.updateSettings({ mode })}
      />
    </>
  )
}

function Rules({ game }: { game: WhosCloser }) {
  const { t } = useTranslation()
  const bold = { b: <strong /> }

  return game.settings.mode === 'moreLess' ? (
    <HowToPlay
      defaultOpen
      steps={[
        { text: t('whosCloser.moreLessRules.step1') },
        { text: <Trans i18nKey="whosCloser.moreLessRules.step2" components={bold} /> },
        { text: t('whosCloser.moreLessRules.step3') },
      ]}
    >
      <div className={styles.scoreTiles}>
        <ScoreTile tone="success" value="+1" label={t('whosCloser.moreLessRules.judgedRight')} />
        <ScoreTile tone="accent" value="+1" label={t('whosCloser.moreLessRules.judgedWrong')} />
      </div>
      <p className={styles.rulesNote}>{t('whosCloser.moreLessRules.note')}</p>
    </HowToPlay>
  ) : (
    <HowToPlay
      defaultOpen
      steps={[
        { text: <Trans i18nKey="whosCloser.closestRules.step1" components={bold} /> },
        { text: t('whosCloser.closestRules.step2') },
        { text: t('whosCloser.closestRules.step3') },
      ]}
    >
      <div className={styles.scoreTiles}>
        <ScoreTile tone="accent" value="+2" label={t('whosCloser.closestRules.bullseye')} />
        <ScoreTile tone="success" value="+1" label={t('whosCloser.closestRules.closest')} />
        {game.settings.penalty && (
          <ScoreTile tone="danger" value="−1" label={t('whosCloser.closestRules.furthest')} />
        )}
      </div>
    </HowToPlay>
  )
}

function ScoreTile(props: { tone: 'accent' | 'success' | 'danger'; value: string; label: string }) {
  return (
    <div className={`${styles.scoreTile} ${styles[props.tone]}`}>
      <strong>{props.value}</strong>
      <span>{props.label}</span>
    </div>
  )
}

function PlayersStep({ game, onEdit }: { game: WhosCloser; onEdit: () => void }) {
  const { t } = useTranslation()
  if (game.settings.mode === 'closest') {
    return <PlayerList minPlayers={MIN_PLAYERS} maxPlayers={MAX_PLAYERS} onEdit={onEdit} />
  }

  const { teamNames } = game.settings
  const setName = (index: number, name: string) => {
    onEdit()
    const next: [string, string] = [...teamNames]
    next[index] = name
    game.updateSettings({ teamNames: next })
  }

  return teamNames.map((name, index) => (
    <TextField
      key={index}
      hideLabel
      label={t('whosCloser.teams.label', { number: index + 1 })}
      value={name}
      maxLength={20}
      placeholder={t('whosCloser.teams.placeholder', { number: index + 1 })}
      onChange={(event) => setName(index, event.target.value)}
    />
  ))
}

/** Points to win and the scoring rules on the left, the categories on the right on desktop. */
function SettingsStep({ game, onEdit }: { game: WhosCloser; onEdit: () => void }) {
  return (
    <div className={styles.settings}>
      <OptionsColumn game={game} />
      <Categories game={game} onEdit={onEdit} />
    </div>
  )
}

function Categories({ game, onEdit }: { game: WhosCloser; onEdit: () => void }) {
  const { t } = useTranslation()
  const { categories } = game.settings

  return (
    <CategoryPicker
      title={t('whosCloser.categories.title')}
      items={CATEGORIES.map((category) => ({
        id: category,
        name: t(`whosCloser.categories.names.${category}`),
        emoji: CATEGORY_EMOJI[category],
      }))}
      extras={[{ id: 'own', name: t('whosCloser.categories.names.own'), emoji: '✍️' }]}
      selected={categories}
      toggle={toggleCategory}
      onChange={(next) => {
        onEdit()
        game.updateSettings({ categories: next })
      }}
    />
  )
}

function OptionsColumn({ game }: { game: WhosCloser }) {
  const { t } = useTranslation()
  const { settings } = game

  return (
    <div className={styles.settingsColumn}>
      <SettingsSection title={t('whosCloser.options.target')}>
        <Stepper
          label={t('whosCloser.options.target')}
          value={settings.target}
          min={MIN_TARGET}
          max={MAX_TARGET}
          presets={TARGET_PRESETS}
          onChange={(target) => game.updateSettings({ target })}
        />
      </SettingsSection>

      {settings.mode === 'moreLess' ? (
        <p className={styles.hint}>{t('whosCloser.options.teamsNote')}</p>
      ) : (
        <SettingsSection title={t('whosCloser.options.rulesTitle')}>
          <Toggle
            label={t('whosCloser.options.shuffle')}
            note={
              settings.shuffleOrder
                ? t('whosCloser.options.shuffleOn')
                : t('whosCloser.options.shuffleOff')
            }
            checked={settings.shuffleOrder}
            onChange={(shuffleOrder) => game.updateSettings({ shuffleOrder })}
          />
          <Toggle
            label={t('whosCloser.options.penalty')}
            note={
              settings.penalty
                ? t('whosCloser.options.penaltyOn')
                : t('whosCloser.options.penaltyOff')
            }
            checked={settings.penalty}
            onChange={(penalty) => game.updateSettings({ penalty })}
          />
        </SettingsSection>
      )}
    </div>
  )
}
