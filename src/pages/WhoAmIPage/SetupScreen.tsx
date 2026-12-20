import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { CategoryPicker } from '../../components/CategoryPicker/CategoryPicker'
import { FormError } from '../../components/FormError/FormError'
import { OptionGroup } from '../../components/OptionGroup/OptionGroup'
import { PlayerList } from '../../components/PlayerList/PlayerList'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { SettingsSection } from '../../components/SettingsSection/SettingsSection'
import { StepHeader } from '../../components/StepHeader/StepHeader'
import { TextField } from '../../components/TextField/TextField'
import { Toggle } from '../../components/Toggle/Toggle'
import { useSplitSettings } from '../../hooks/useSplitSettings'
import { MAX_PLAYERS, type PlayersError } from '../../players/players'
import {
  CATEGORIES,
  DURATIONS,
  MAX_CUSTOM_LENGTH,
  TARGETS,
  TOPICS,
  type Category,
  type Mode,
  type SetupError,
} from '../../games/who-am-i/whoAmI'
import styles from './WhoAmIPage.module.css'
import { MIN_PLAYERS, type SetupStep, type WhoAmI } from './useWhoAmI'

const TOPIC_EMOJI: Readonly<Record<Category, string>> = {
  animals: '🦒',
  countries: '🌍',
  famous: '⭐',
  food: '🍔',
  heroes: '🦸',
  jobs: '👩‍🚒',
  sports: '⚽',
  things: '🧸',
}

const STEPS: readonly SetupStep[] = ['players', 'settings']

const STEP_TITLES = {
  players: 'ui.players',
  settings: 'ui.settings',
} as const

/** Before the game: players, then the target, timer and categories (two steps on a phone). */
export function SetupScreen({ game, step }: { game: WhoAmI; step: SetupStep }) {
  const { t } = useTranslation()
  const { mode } = game.settings
  const [error, setError] = useState<SetupError | PlayersError | null>(null)
  const index = STEPS.indexOf(step)
  const split = useSplitSettings()
  const onCategories = step === 'settings' && split.separate && split.showSecond
  const last = step === 'settings' && split.showSecond

  const errorText = (code: SetupError | PlayersError) =>
    code === 'duplicateNames' || code === 'tooMany'
      ? t(`players.errors.${code}`, { max: MAX_PLAYERS })
      : t(`whoAmI.setup.${code}`)

  const goTo = (next: SetupStep | undefined) => {
    setError(null)
    split.close()
    if (next) game.openSetup(next)
    else game.home()
  }

  const goForward = () => {
    if (step === 'settings' && !last) return split.open()
    const stepError = game.checkStep(step)
    if (stepError) return setError(stepError)
    if (last) game.start()
    else goTo(STEPS[index + 1])
  }

  return (
    <ScreenLayout
      width={step === 'settings' ? 'wide' : 'column'}
      header={
        <StepHeader
          title={onCategories ? t('ui.categories') : t(STEP_TITLES[step])}
          step={{
            current: onCategories ? 3 : index + 1,
            total: split.separate ? 3 : 2,
          }}
          onBack={() => (onCategories ? split.close() : goTo(STEPS[index - 1]))}
        />
      }
      footer={
        <>
          {error && <FormError>{errorText(error)}</FormError>}
          <Button className={mode === 'fast' ? undefined : styles.primarySun} onClick={goForward}>
            {last ? t('whoAmI.setup.start') : t('ui.next')}
          </Button>
        </>
      }
    >
      {step === 'players' && (
        <PlayerList
          minPlayers={MIN_PLAYERS}
          maxPlayers={MAX_PLAYERS}
          onEdit={() => setError(null)}
        />
      )}
      {step === 'settings' && (
        <div className={styles.settings}>
          {split.showFirst && <OptionsColumn game={game} mode={mode} />}
          {split.showSecond && <TopicsColumn game={game} onEdit={() => setError(null)} />}
        </div>
      )}
    </ScreenLayout>
  )
}

function TopicsColumn({ game, onEdit }: { game: WhoAmI; onEdit: () => void }) {
  const { t } = useTranslation()
  const { settings, update } = game

  return (
    <div className={styles.settingsColumn}>
      <CategoryPicker
        title={t('whoAmI.setup.topics')}
        items={CATEGORIES.map((topic) => ({
          id: topic,
          name: t(`whoAmI.topics.${topic}`),
          emoji: TOPIC_EMOJI[topic],
        }))}
        extras={[
          {
            id: 'custom',
            name: t('whoAmI.topics.custom'),
            emoji: '✍️',
          },
        ]}
        selected={settings.topics}
        onChange={(topics) => {
          onEdit()
          update({ ...settings, topics: TOPICS.filter((topic) => topics.includes(topic)) })
        }}
      />
      {settings.topics.includes('custom') && (
        <TextField
          multiline
          label={t('whoAmI.setup.customLabel')}
          hint={t('whoAmI.setup.customHint')}
          maxLength={MAX_CUSTOM_LENGTH}
          placeholder={t('whoAmI.setup.customPlaceholder')}
          value={settings.custom}
          onChange={(event) => {
            onEdit()
            update({ ...settings, custom: event.target.value })
          }}
        />
      )}
    </div>
  )
}

function OptionsColumn({ game, mode }: { game: WhoAmI; mode: Mode }) {
  const { t } = useTranslation()
  const { settings, update } = game
  const targetLabel = t(`whoAmI.setup.target.${mode}`)

  return (
    <div className={styles.settingsColumn}>
      <SettingsSection title={targetLabel}>
        <OptionGroup
          label={targetLabel}
          value={settings.targets[mode]}
          options={TARGETS[mode].map((target) => ({ value: target, label: String(target) }))}
          onChange={(target) =>
            update({ ...settings, targets: { ...settings.targets, [mode]: target } })
          }
        />
      </SettingsSection>
      {mode === 'fast' && (
        <SettingsSection title={t('whoAmI.setup.duration')}>
          <OptionGroup
            label={t('whoAmI.setup.duration')}
            value={settings.duration}
            options={DURATIONS.map((seconds) => ({
              value: seconds,
              label: t('whoAmI.setup.seconds', { seconds }),
            }))}
            onChange={(duration) => update({ ...settings, duration })}
          />
        </SettingsSection>
      )}
      <SettingsSection title={t('ui.rules')}>
        <Toggle
          label={t('ui.shuffle.label')}
          note={settings.shuffleOrder ? t('ui.shuffle.on') : t('ui.shuffle.off')}
          checked={settings.shuffleOrder}
          onChange={(shuffleOrder) => update({ ...settings, shuffleOrder })}
        />
      </SettingsSection>
    </div>
  )
}
