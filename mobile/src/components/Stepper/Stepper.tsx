import { useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useGameTheme } from '@/theme/themeContext'
import { colors, radius, space, tapTarget, text } from '@/theme/tokens'

interface StepperProps {
  /** What the number counts, for screen readers ("Spies", "Points to win"). */
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
  /** Quick picks shown under the stepper. */
  presets?: readonly number[]
  /** How to show the value, e.g. "60 s". */
  format?: (value: number) => string
}

/** A number picked with − and + buttons, plus optional quick picks. */
export function Stepper({
  label,
  value,
  min,
  max,
  onChange,
  presets,
  format = String,
}: StepperProps) {
  const { t } = useTranslation()
  const theme = useGameTheme()
  const set = (next: number) => onChange(Math.min(max, Math.max(min, next)))

  const button = (sign: '−' | '+', next: number, disabled: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t(sign === '+' ? 'ui.increase' : 'ui.decrease', { label })}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => set(next)}
      style={[styles.button, disabled && styles.disabled]}
    >
      <Text style={styles.sign}>{sign}</Text>
    </Pressable>
  )

  return (
    <View style={styles.stepper}>
      <View style={styles.controls}>
        {button('−', value - 1, value <= min)}
        <Text accessibilityLabel={label} accessibilityLiveRegion="polite" style={styles.value}>
          {format(value)}
        </Text>
        {button('+', value + 1, value >= max)}
      </View>
      {presets && (
        <View style={styles.presets}>
          {presets.map((preset) => {
            const selected = preset === value
            return (
              <Pressable
                key={preset}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => set(preset)}
                style={[styles.preset, selected && { backgroundColor: theme.accent }]}
              >
                <Text style={[styles.presetLabel, selected && { color: theme.onAccent }]}>
                  {format(preset)}
                </Text>
              </Pressable>
            )
          })}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  stepper: { gap: space[3] },
  controls: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  button: {
    width: tapTarget + 8,
    height: tapTarget + 8,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
  },
  disabled: { opacity: 0.35 },
  sign: { color: colors.text, fontSize: 28, fontWeight: '600' },
  value: { flex: 1, color: colors.text, fontSize: 40, fontWeight: '900', textAlign: 'center' },
  presets: { flexDirection: 'row', gap: space[2] },
  preset: {
    flex: 1,
    minHeight: tapTarget,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
  },
  presetLabel: { color: colors.text, fontSize: text.md, fontWeight: '700' },
})
