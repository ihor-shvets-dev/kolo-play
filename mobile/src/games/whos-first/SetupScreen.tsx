import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, Text, View } from 'react-native'
import { GROUP_EMOJI, GROUPS } from '@shared/games/whos-first/categories/bank'
import type { SetupStep } from '@shared/games/whos-first/storage'
import {
  categoriesIn,
  lettersFor,
  MAX_PLAYERS,
  MAX_TARGET,
  MIN_PLAYERS,
  MIN_TARGET,
  TARGET_PRESETS,
  type SetupError,
} from '@shared/games/whos-first/whosFirst'
import { Button } from '@/components/Button/Button'
import { CategoryPicker } from '@/components/CategoryPicker/CategoryPicker'
import { FormError } from '@/components/FormError/FormError'
import { GameIntro } from '@/components/GameIntro/GameIntro'
import { HowToPlay } from '@/components/HowToPlay/HowToPlay'
import { ruleText } from '@/components/HowToPlay/ruleText'
import { PlayerList } from '@/components/PlayerList/PlayerList'
import { ScreenLayout } from '@/components/ScreenLayout/ScreenLayout'
import { SettingsSection } from '@/components/SettingsSection/SettingsSection'
import { StepHeader } from '@/components/StepHeader/StepHeader'
import { Stepper } from '@/components/Stepper/Stepper'
import { Toggle } from '@/components/Toggle/Toggle'
import { useGameTheme } from '@/theme/themeContext'
import { colors, radius, space, text } from '@/theme/tokens'
import type { WhosFirst } from './useWhosFirst'

const STEPS: readonly SetupStep[] = ['home', 'players', 'settings']
const RULES = ['letter', 'category', 'first', 'stuck', 'win'] as const

/** Home with the rules, then players, then settings. */
export function SetupScreen({ whosFirst }: { whosFirst: WhosFirst }) {
  const { t } = useTranslation()
  const [error, setError] = useState<SetupError | null>(null)
  const { step, settings, alphabet } = whosFirst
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
          {step === 'settings' && (
            <Text style={styles.summary}>
              {t('whosFirst.settings.summary', {
                target: settings.target,
                letters: lettersFor(alphabet, settings.hardLetters).length,
                categories: categoriesIn(settings.groups).length,
              })}
            </Text>
          )}
          {error && <FormError>{errorText(error)}</FormError>}
          <Button
            label={
              step === 'home'
                ? t('ui.newGame')
                : step === 'players'
                  ? t('ui.next')
                  : t('whosFirst.settings.start')
            }
            onPress={goForward}
          />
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
      <GameIntro art="⚡" title={t('games.whos-first.name')} tagline={t('whosFirst.tagline')} />
      <HowToPlay
        steps={RULES.map((rule) => (
          <Text key={rule} style={ruleText.text}>
            <Text style={ruleText.bold}>{t(`whosFirst.rules.${rule}.title`)}</Text>
            {'\n'}
            {t(`whosFirst.rules.${rule}.text`)}
          </Text>
        ))}
      />
    </>
  )
}

function SettingsStep({ whosFirst, onEdit }: { whosFirst: WhosFirst; onEdit: () => void }) {
  const { t } = useTranslation()
  const theme = useGameTheme()
  const { settings, alphabet } = whosFirst
  const letters = lettersFor(alphabet, true).sort((a, b) => a.localeCompare(b))

  return (
    <>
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
        aside={
          <Text style={styles.count}>
            {t('whosFirst.settings.letterCount', {
              count: lettersFor(alphabet, settings.hardLetters).length,
            })}
          </Text>
        }
      >
        <Toggle
          label={t('whosFirst.settings.hardLetters')}
          note={t('whosFirst.settings.hardLettersNote', { letters: alphabet.hard.join(', ') })}
          checked={settings.hardLetters}
          onChange={(hardLetters) => whosFirst.updateSettings({ hardLetters })}
        />
        <View style={styles.letters} aria-hidden>
          {letters.map((letter) => {
            const hard = alphabet.hard.includes(letter)
            return (
              <Text
                key={letter}
                style={[
                  styles.letter,
                  hard && { color: theme.accent2 },
                  hard && !settings.hardLetters && styles.off,
                ]}
              >
                {letter}
              </Text>
            )
          })}
        </View>
      </SettingsSection>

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
    </>
  )
}

const styles = StyleSheet.create({
  summary: { color: colors.textMuted, fontSize: text.sm, textAlign: 'center' },
  count: { color: colors.textMuted, fontSize: text.sm },
  letters: { flexDirection: 'row', flexWrap: 'wrap', gap: space[1] },
  letter: {
    width: 30,
    height: 30,
    lineHeight: 30,
    borderRadius: radius.md - 4,
    overflow: 'hidden',
    backgroundColor: colors.surfaceRaised,
    color: colors.text,
    fontSize: text.sm,
    fontWeight: '800',
    textAlign: 'center',
  },
  off: { opacity: 0.3, textDecorationLine: 'line-through' },
})
