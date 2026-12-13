import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, Text } from 'react-native'
import {
  CATEGORIES,
  DURATIONS,
  MAX_CUSTOM_LENGTH,
  MODES,
  TARGETS,
  TOPICS,
  type Category,
  type Mode,
  type SetupError,
} from '@shared/games/who-am-i/whoAmI'
import { MAX_PLAYERS, type PlayersError } from '@shared/players/players'
import { Button } from '@/components/Button/Button'
import { CategoryPicker } from '@/components/CategoryPicker/CategoryPicker'
import { FormError } from '@/components/FormError/FormError'
import { GameIntro } from '@/components/GameIntro/GameIntro'
import { HowToPlay } from '@/components/HowToPlay/HowToPlay'
import { ModePicker } from '@/components/ModePicker/ModePicker'
import { OptionGroup } from '@/components/OptionGroup/OptionGroup'
import { PlayerList } from '@/components/PlayerList/PlayerList'
import { ScreenLayout } from '@/components/ScreenLayout/ScreenLayout'
import { SettingsSection } from '@/components/SettingsSection/SettingsSection'
import { StepHeader } from '@/components/StepHeader/StepHeader'
import { TextField } from '@/components/TextField/TextField'
import { colors, text } from '@/theme/tokens'
import { useModeButton } from './useModeButton'
import { MIN_PLAYERS, type SetupStep, type WhoAmI } from './useWhoAmI'

const MODE_EMOJI: Readonly<Record<Mode, string>> = { fast: '⏱️', yesNo: '❓' }
const RULES = ['turns', 'modes', 'win'] as const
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
const STEPS: readonly SetupStep[] = ['players', 'topics', 'rules']
const STEP_TITLES = {
  players: 'ui.players',
  topics: 'whoAmI.setup.topics',
  rules: 'ui.settings',
} as const

/** The intro, the two modes and the rules, then "New game" opens the setup steps. */
export function HomeScreen({ game }: { game: WhoAmI }) {
  const { t } = useTranslation()
  return (
    <ScreenLayout
      footer={
        <>
          {game.match && (
            <Button label={t('whoAmI.continue')} variant="secondary" onPress={game.resume} />
          )}
          <Button label={t('ui.newGame')} onPress={() => game.openSetup('players')} />
        </>
      }
    >
      <GameIntro art="🤔" title={t('games.who-am-i.name')} tagline={t('whoAmI.tagline')} />
      <ModePicker
        label={t('whoAmI.modeLabel')}
        value={game.settings.mode}
        modes={MODES.map((mode) => ({
          value: mode,
          emoji: MODE_EMOJI[mode],
          title: t(`whoAmI.modes.${mode}.title`),
          description: t(`whoAmI.modes.${mode}.description`),
        }))}
        onChange={game.pickMode}
      />
      <HowToPlay steps={RULES.map((rule) => t(`whoAmI.rules.${rule}`))} />
    </ScreenLayout>
  )
}

/** Three steps before the game: players, categories, then the target and timer. */
export function SetupScreen({ game, step }: { game: WhoAmI; step: SetupStep }) {
  const { t } = useTranslation()
  const { mode } = game.settings
  const colours = useModeButton(mode)
  const [error, setError] = useState<SetupError | PlayersError | null>(null)
  const index = STEPS.indexOf(step)
  const last = index === STEPS.length - 1

  const errorText = (code: SetupError | PlayersError) =>
    code === 'duplicateNames' || code === 'tooMany'
      ? t(`players.errors.${code}`, { max: MAX_PLAYERS })
      : t(`whoAmI.setup.${code}`)

  const goTo = (next: SetupStep | undefined) => {
    setError(null)
    if (next) game.openSetup(next)
    else game.home()
  }

  const goForward = () => {
    const stepError = game.checkStep(step)
    if (stepError) return setError(stepError)
    if (last) game.start()
    else goTo(STEPS[index + 1])
  }

  return (
    <ScreenLayout
      header={
        <StepHeader
          title={t(STEP_TITLES[step])}
          step={{ current: index + 1, total: STEPS.length }}
          onBack={() => goTo(STEPS[index - 1])}
        />
      }
      footer={
        <>
          {error && <FormError>{errorText(error)}</FormError>}
          <Button
            label={last ? t('whoAmI.setup.start') : t('ui.next')}
            {...colours}
            onPress={goForward}
          />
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
      {step === 'topics' && <TopicsStep game={game} onEdit={() => setError(null)} />}
      {step === 'rules' && <RulesStep game={game} mode={mode} />}
    </ScreenLayout>
  )
}

function TopicsStep({ game, onEdit }: { game: WhoAmI; onEdit: () => void }) {
  const { t } = useTranslation()
  const { settings, update } = game

  return (
    <>
      <CategoryPicker
        title={t('whoAmI.setup.topics')}
        items={CATEGORIES.map((topic) => ({
          id: topic,
          name: t(`whoAmI.topics.${topic}`),
          emoji: TOPIC_EMOJI[topic],
        }))}
        extras={[{ id: 'custom', name: t('whoAmI.topics.custom'), emoji: '✍️' }]}
        selected={settings.topics}
        onChange={(topics) => {
          onEdit()
          update({ ...settings, topics: TOPICS.filter((topic) => topics.includes(topic)) })
        }}
      />
      {settings.topics.includes('custom') && (
        <>
          <TextField
            multiline
            label={t('whoAmI.setup.customLabel')}
            maxLength={MAX_CUSTOM_LENGTH}
            placeholder={t('whoAmI.setup.customPlaceholder')}
            value={settings.custom}
            onChangeText={(custom) => {
              onEdit()
              update({ ...settings, custom })
            }}
          />
          <Text style={styles.hint}>{t('whoAmI.setup.customHint')}</Text>
        </>
      )}
    </>
  )
}

function RulesStep({ game, mode }: { game: WhoAmI; mode: Mode }) {
  const { t } = useTranslation()
  const { settings, update } = game
  const targetLabel = t(`whoAmI.setup.target.${mode}`)

  return (
    <>
      <Text style={styles.lead}>{t(`whoAmI.modes.${mode}.intro`)}</Text>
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
    </>
  )
}

const styles = StyleSheet.create({
  hint: { color: colors.textMuted, fontSize: text.sm },
  lead: { color: colors.textMuted, fontSize: text.md, lineHeight: 22 },
})
