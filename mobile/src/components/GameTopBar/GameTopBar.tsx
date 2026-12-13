import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors, radius, space, tapTarget, text } from '@/theme/tokens'

interface GameTopBarProps {
  /** Where you are, e.g. "Round 3" or the game's name. */
  title: string
  /** A short line under it, e.g. "Play to 10". */
  subtitle?: string
  /** Names the end button for screen readers. */
  endLabel: string
  onEnd: () => void
}

/** The strip above every game in play: where you are, and a way to end the game. */
export function GameTopBar({ title, subtitle, endLabel, onEnd }: GameTopBarProps) {
  return (
    <View style={styles.bar}>
      <View style={styles.info}>
        <Text style={styles.title}>{title}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={endLabel}
        onPress={onEnd}
        style={styles.end}
      >
        <Text style={styles.flag}>🏁</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  info: { flex: 1 },
  title: { color: colors.text, fontSize: text.lg, fontWeight: '800' },
  subtitle: { color: colors.textMuted, fontSize: text.sm },
  end: {
    width: tapTarget,
    height: tapTarget,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  flag: { fontSize: text.lg },
})
