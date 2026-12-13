import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { StyleSheet, Text, View } from 'react-native'
import { CATEGORIES, CATEGORY_EMOJI } from '@shared/games/whos-closer/questions/bank'
import type { SetupStep } from '@shared/games/whos-closer/storage'
import {
  MAX_PLAYERS,
  MAX_TARGET,
  MIN_PLAYERS,
  MIN_TARGET,
  toggleCategory,
  type SetupError,
} from '@shared/games/whos-closer/whosCloser'
import { Button } from '@/components/Button/Button'
import { CategoryPicker } from '@/components/CategoryPicker/CategoryPicker'
import { FormError } from '@/components/FormError/FormError'
import { GameIntro } from '@/components/GameIntro/GameIntro'
import { HowToPlay } from '@/components/HowToPlay/HowToPlay'
import { ruleText } from '@/components/HowToPlay/ruleText'
import { ModePicker } from '@/components/ModePicker/ModePicker'
import { PlayerList } from '@/components/PlayerList/PlayerList'
import { ScreenLayout } from '@/components/ScreenLayout/ScreenLayout'
import { SettingsSection } from '@/components/SettingsSection/SettingsSection'
import { StepHeader } from '@/components/StepHeader/StepHeader'
import { Stepper } from '@/components/Stepper/Stepper'
import { TextField } from '@/components/TextField/TextField'
import { Toggle } from '@/components/Toggle/Toggle'
import { useGameTheme } from '@/theme/themeContext'
import { colors, radius, space, text } from '@/theme/tokens'
import type { WhosCloser } from './useWhosCloser'

const STEPS: readonly SetupStep[] = ['home', 'players', 'categories', 'options']
const MODES = [
  { value: 'closest', emoji: '🎯' },
  { value: 'moreLess', emoji: '↕️' },
] as const
const TARGET_PRESETS = [5, 10, 15, 20] as const

/** The four setup steps: mode and rules, players, categories, options. */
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
    if (step === 'categories' && settings.categories.length === 0) {
      return setError('noCategories')
    }
    if (step === 'options') {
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
      : step === 'categories'
        ? t('whosCloser.categories.title')
        : t('whosCloser.options.title')

  return (
    <ScreenLayout
      header={
        step !== 'home' && (
          <StepHeader
            title={title}
            step={{ current: index, total: 3 }}
            onBack={() => goTo(STEPS[index - 1] ?? 'home')}
          />
        )
      }
      footer={
        <>
          {error && <FormError>{errorText(error)}</FormError>}
          <Button
            label={
              step === 'home'
                ? t('ui.newGame')
                : step === 'options'
                  ? t('whosCloser.options.start')
                  : t('ui.next')
            }
            onPress={goForward}
          />
        </>
      }
    >
      {step === 'home' && <HomeStep game={game} />}
      {step === 'players' && <PlayersStep game={game} onEdit={() => setError(null)} />}
      {step === 'categories' && <CategoriesStep game={game} onEdit={() => setError(null)} />}
      {step === 'options' && <OptionsStep game={game} />}
    </ScreenLayout>
  )
}

function Rule({
  i18nKey,
}: {
  i18nKey: 'whosCloser.closestRules.step1' | 'whosCloser.moreLessRules.step2'
}) {
  return (
    <Trans
      parent={Text}
      style={ruleText.text}
      i18nKey={i18nKey}
      components={{ b: <Text style={ruleText.bold} /> }}
    />
  )
}

function HomeStep({ game }: { game: WhosCloser }) {
  const { t } = useTranslation()
  const isTeams = game.settings.mode === 'moreLess'

  return (
    <>
      <GameIntro art="🎯" title={t('games.whos-closer.name')} tagline={t('whosCloser.tagline')} />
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
      {isTeams ? (
        <HowToPlay
          defaultOpen
          steps={[
            t('whosCloser.moreLessRules.step1'),
            <Rule key="2" i18nKey="whosCloser.moreLessRules.step2" />,
            t('whosCloser.moreLessRules.step3'),
          ]}
        >
          <View style={styles.tiles}>
            <ScoreTile
              tone="success"
              value="+1"
              label={t('whosCloser.moreLessRules.judgedRight')}
            />
            <ScoreTile tone="accent" value="+1" label={t('whosCloser.moreLessRules.judgedWrong')} />
          </View>
          <Text style={styles.note}>{t('whosCloser.moreLessRules.note')}</Text>
        </HowToPlay>
      ) : (
        <HowToPlay
          defaultOpen
          steps={[
            <Rule key="1" i18nKey="whosCloser.closestRules.step1" />,
            t('whosCloser.closestRules.step2'),
            t('whosCloser.closestRules.step3'),
          ]}
        >
          <View style={styles.tiles}>
            <ScoreTile tone="accent" value="+2" label={t('whosCloser.closestRules.bullseye')} />
            <ScoreTile tone="success" value="+1" label={t('whosCloser.closestRules.closest')} />
            {game.settings.penalty && (
              <ScoreTile tone="danger" value="−1" label={t('whosCloser.closestRules.furthest')} />
            )}
          </View>
        </HowToPlay>
      )}
    </>
  )
}

function ScoreTile(props: { tone: 'accent' | 'success' | 'danger'; value: string; label: string }) {
  const theme = useGameTheme()
  const color =
    props.tone === 'accent'
      ? theme.accent2
      : props.tone === 'success'
        ? colors.success
        : colors.danger
  return (
    <View style={styles.tile}>
      <Text style={[styles.tileValue, { color }]}>{props.value}</Text>
      <Text style={styles.tileLabel}>{props.label}</Text>
    </View>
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
      onChangeText={(value) => setName(index, value)}
    />
  ))
}

function CategoriesStep({ game, onEdit }: { game: WhosCloser; onEdit: () => void }) {
  const { t } = useTranslation()
  return (
    <CategoryPicker
      title={t('whosCloser.categories.title')}
      items={CATEGORIES.map((category) => ({
        id: category,
        name: t(`whosCloser.categories.names.${category}`),
        emoji: CATEGORY_EMOJI[category],
      }))}
      extras={[{ id: 'own', name: t('whosCloser.categories.names.own'), emoji: '✍️' }]}
      selected={game.settings.categories}
      toggle={toggleCategory}
      onChange={(categories) => {
        onEdit()
        game.updateSettings({ categories })
      }}
    />
  )
}

function OptionsStep({ game }: { game: WhosCloser }) {
  const { t } = useTranslation()
  const { settings } = game

  return (
    <>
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
        <Text style={styles.note}>{t('whosCloser.options.teamsNote')}</Text>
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
    </>
  )
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', gap: space[2], marginTop: space[2] },
  tile: {
    flex: 1,
    alignItems: 'center',
    gap: space[1],
    padding: space[3],
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
  },
  tileValue: { fontSize: text.xl, fontWeight: '900' },
  tileLabel: { color: colors.textMuted, fontSize: 12, textAlign: 'center' },
  note: { color: colors.textMuted, fontSize: text.sm, lineHeight: 20, paddingBottom: space[2] },
})
