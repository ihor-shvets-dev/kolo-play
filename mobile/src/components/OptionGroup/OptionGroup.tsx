import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useGameTheme } from '@/theme/themeContext'
import { colors, radius, space, tapTarget, text } from '@/theme/tokens'

export interface Option<T> {
  value: T
  label: string
  /** A second line under the label, e.g. an example or the player count. */
  note?: string
}

interface OptionGroupProps<T> {
  /** Names the group for screen readers; the visible title comes from the section. */
  label: string
  options: readonly Option<T>[]
  value: T
  onChange: (value: T) => void
}

/**
 * Pick one of a few options: a segmented row when the options are short,
 * stacked cards when they carry a note.
 */
export function OptionGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: OptionGroupProps<T>) {
  const theme = useGameTheme()
  const withNotes = options.some((option) => option.note)
  return (
    <View accessibilityLabel={label} style={withNotes ? styles.cards : styles.row}>
      {options.map((option) => {
        const selected = option.value === value
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={[
              styles.option,
              !withNotes && styles.segment,
              selected && { backgroundColor: theme.accent, borderColor: theme.accent },
            ]}
          >
            <Text
              style={[styles.label, selected && { color: theme.onAccent }]}
              numberOfLines={withNotes ? undefined : 1}
              adjustsFontSizeToFit
            >
              {option.label}
            </Text>
            {option.note && (
              <Text style={[styles.note, selected && { color: theme.onAccent }]}>
                {option.note}
              </Text>
            )}
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space[2] },
  cards: { gap: space[2] },
  option: {
    minHeight: tapTarget,
    paddingHorizontal: space[3],
    paddingVertical: space[2],
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceRaised,
    justifyContent: 'center',
    gap: 2,
  },
  segment: { flex: 1, alignItems: 'center', borderRadius: radius.full },
  label: { color: colors.text, fontSize: text.md, fontWeight: '700' },
  note: { color: colors.textMuted, fontSize: text.sm },
})
