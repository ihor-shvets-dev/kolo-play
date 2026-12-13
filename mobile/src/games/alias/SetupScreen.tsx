import type { ReactNode } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import {
  DIFFICULTIES,
  DURATIONS,
  MAX_NAME_LENGTH,
  MAX_TEAMS,
  MIN_TEAMS,
  TARGETS,
  type Settings,
} from '@shared/games/alias/alias'
import type { SetupStep } from '@shared/games/alias/storage'
import { Button } from '@/components/Button/Button'
import { GameIntro } from '@/components/GameIntro/GameIntro'
import { HowToPlay } from '@/components/HowToPlay/HowToPlay'
import { ruleText } from '@/components/HowToPlay/ruleText'
import { OptionGroup } from '@/components/OptionGroup/OptionGroup'
import { ScreenLayout } from '@/components/ScreenLayout/ScreenLayout'
import { SettingsSection } from '@/components/SettingsSection/SettingsSection'
import { StepHeader } from '@/components/StepHeader/StepHeader'
import { Toggle } from '@/components/Toggle/Toggle'
import { colors, playerColor, radius, space, tapTarget, text } from '@/theme/tokens'
import type { Alias } from './useAlias'

const STEPS: readonly SetupStep[] = ['home', 'teams', 'settings']
const RULES = ['teams', 'allowed', 'swipe', 'lastWord', 'buttons', 'end'] as const

interface SetupScreenProps {
  alias: Alias
  /** The home step: the game's title and rules, and for Crocodile its mode picker. */
  home: ReactNode
}

/** Home with the rules, then teams, then settings. */
export function SetupScreen({ alias, home }: SetupScreenProps) {
  const { t } = useTranslation()
  const { step } = alias
  const index = STEPS.indexOf(step)

  return (
    <ScreenLayout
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
          <Button label={t('alias.settings.start')} onPress={alias.start} />
        ) : (
          <Button
            label={step === 'home' ? t('ui.newGame') : t('ui.next')}
            onPress={() => alias.goTo(STEPS[index + 1] ?? 'home')}
          />
        )
      }
    >
      {step === 'home' && home}
      {step === 'teams' && <TeamsStep alias={alias} />}
      {step === 'settings' && <SettingsStep alias={alias} />}
    </ScreenLayout>
  )
}

export function AliasHome() {
  const { t } = useTranslation()
  return (
    <>
      <GameIntro art="🗣️" title={t('games.alias.name')} tagline={t('alias.tagline')} />
      <HowToPlay
        steps={RULES.map((rule) => (
          <Trans
            key={rule}
            parent={Text}
            style={ruleText.text}
            i18nKey={`alias.rules.${rule}`}
            components={{ b: <Text style={ruleText.bold} /> }}
          />
        ))}
      />
    </>
  )
}

function TeamsStep({ alias }: { alias: Alias }) {
  const { t } = useTranslation()
  const { teams } = alias

  return (
    <>
      {teams.map((team, index) => {
        const number = index + 1
        return (
          <View key={index} style={styles.teamRow}>
            <View style={[styles.dot, { backgroundColor: playerColor(team.color) }]} />
            <TextInput
              style={styles.teamInput}
              value={team.name}
              maxLength={MAX_NAME_LENGTH}
              autoCorrect={false}
              placeholder={t('alias.teams.placeholder', { number })}
              placeholderTextColor={colors.textMuted}
              accessibilityLabel={t('alias.teams.label', { number })}
              onChangeText={(name) => alias.renameTeam(index, name)}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('alias.teams.random', { number })}
              onPress={() => alias.rollTeamName(index)}
              style={styles.mini}
            >
              <Text style={styles.miniIcon}>🎲</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('alias.teams.remove', { number })}
              accessibilityState={{ disabled: teams.length <= MIN_TEAMS }}
              disabled={teams.length <= MIN_TEAMS}
              onPress={() => alias.removeTeam(index)}
              style={[styles.mini, teams.length <= MIN_TEAMS && styles.disabled]}
            >
              <Text style={styles.miniIcon}>✕</Text>
            </Pressable>
          </View>
        )
      })}
      {teams.length < MAX_TEAMS && (
        <Pressable accessibilityRole="button" onPress={alias.addTeam} style={styles.add}>
          <Text style={styles.addLabel}>+ {t('alias.teams.add')}</Text>
        </Pressable>
      )}
      <Text style={styles.hint}>
        {teams.length >= MAX_TEAMS ? t('alias.teams.full') : t('alias.teams.hint')}
      </Text>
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

const styles = StyleSheet.create({
  teamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingLeft: space[3],
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  dot: { width: 14, height: 14, borderRadius: radius.full },
  teamInput: {
    flex: 1,
    minHeight: tapTarget,
    color: colors.text,
    fontSize: text.md,
    fontWeight: '700',
  },
  mini: { width: tapTarget, height: tapTarget, alignItems: 'center', justifyContent: 'center' },
  miniIcon: { color: colors.textMuted, fontSize: text.md },
  disabled: { opacity: 0.3 },
  add: {
    minHeight: tapTarget,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addLabel: { color: colors.textMuted, fontSize: text.md, fontWeight: '600' },
  hint: { color: colors.textMuted, fontSize: text.sm, textAlign: 'center' },
})
