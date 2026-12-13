import { StyleSheet, Switch, Text, View } from 'react-native'
import { useGameTheme } from '@/theme/themeContext'
import { colors, space, text } from '@/theme/tokens'

interface ToggleProps {
  label: string
  note?: string
  checked: boolean
  onChange: (checked: boolean) => void
}

/** An on/off setting: a switch with its name and a short explanation. */
export function Toggle({ label, note, checked, onChange }: ToggleProps) {
  const theme = useGameTheme()
  return (
    <View style={styles.toggle}>
      <View style={styles.text}>
        <Text style={styles.label}>{label}</Text>
        {note && <Text style={styles.note}>{note}</Text>}
      </View>
      <Switch
        accessibilityLabel={label}
        value={checked}
        onValueChange={onChange}
        trackColor={{ true: theme.accent, false: colors.border }}
        thumbColor={colors.text}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  toggle: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  text: { flex: 1, gap: 2 },
  label: { color: colors.text, fontSize: text.md, fontWeight: '700' },
  note: { color: colors.textMuted, fontSize: text.sm },
})
