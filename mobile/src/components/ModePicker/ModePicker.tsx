import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useGameTheme } from '@/theme/themeContext'
import { colors, radius, space, text } from '@/theme/tokens'

export interface Mode<T> {
  value: T
  emoji: string
  title: string
  description: string
}

interface ModePickerProps<T> {
  /** Names the group for screen readers, e.g. "Game mode". */
  label: string
  modes: readonly Mode<T>[]
  value: T
  onChange: (value: T) => void
}

/** Choose how to play: large cards, one per game mode. */
export function ModePicker<T extends string>({
  label,
  modes,
  value,
  onChange,
}: ModePickerProps<T>) {
  const theme = useGameTheme()
  return (
    <View accessibilityLabel={label} style={styles.modes}>
      {modes.map((mode) => {
        const selected = mode.value === value
        return (
          <Pressable
            key={mode.value}
            accessibilityRole="button"
            accessibilityLabel={`${mode.title}. ${mode.description}`}
            accessibilityState={{ selected }}
            onPress={() => onChange(mode.value)}
            style={[styles.mode, selected && { borderColor: theme.accent }]}
          >
            <Text style={styles.emoji} aria-hidden>
              {mode.emoji}
            </Text>
            <View style={styles.text}>
              <Text style={styles.title}>{mode.title}</Text>
              <Text style={styles.description}>{mode.description}</Text>
            </View>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  modes: { gap: space[2] },
  mode: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    padding: space[4],
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  emoji: { fontSize: 28 },
  text: { flex: 1, gap: space[1] },
  title: { color: colors.text, fontSize: text.md, fontWeight: '800' },
  description: { color: colors.textMuted, fontSize: text.sm, lineHeight: 19 },
})
