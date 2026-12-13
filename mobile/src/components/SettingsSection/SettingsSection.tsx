import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { colors, radius, space, text } from '@/theme/tokens'

interface SettingsSectionProps {
  title: string
  /** Right side of the heading: a count, or a small action like "Select all". */
  aside?: ReactNode
  hint?: string
  children: ReactNode
}

/** A titled group of settings on a card. Every game's setup is built from these. */
export function SettingsSection({ title, aside, hint, children }: SettingsSectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.head}>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {aside}
      </View>
      {hint && <Text style={styles.hint}>{hint}</Text>}
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  section: {
    gap: space[3],
    padding: space[4],
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { flex: 1, color: colors.text, fontSize: text.md, fontWeight: '800' },
  hint: { color: colors.textMuted, fontSize: text.sm, marginTop: -space[2] },
})
