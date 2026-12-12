import { useTranslation } from 'react-i18next'
import { StyleSheet, Text, View } from 'react-native'
import { colors, radius, space, text } from '@/theme/tokens'

interface HowToPlayProps {
  steps: readonly string[]
  /** Number colour, usually the game's accent. */
  accent: string
}

/** A game's rules as short numbered steps, like the web's HowToPlay block. */
export function HowToPlay({ steps, accent }: HowToPlayProps) {
  const { t } = useTranslation()
  return (
    <View style={styles.box}>
      <Text accessibilityRole="header" style={styles.title}>
        {t('ui.howToPlay')}
      </Text>
      {steps.map((step, index) => (
        <View key={index} style={styles.step}>
          <Text style={[styles.number, { color: accent }]}>{index + 1}</Text>
          <Text style={styles.text}>{step}</Text>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  box: {
    gap: space[3],
    padding: space[4],
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  title: { color: colors.text, fontSize: text.md, fontWeight: '700' },
  step: { flexDirection: 'row', gap: space[3] },
  number: { width: 20, fontSize: text.md, fontWeight: '800', textAlign: 'center' },
  text: { flex: 1, color: colors.textMuted, fontSize: text.md, lineHeight: 22 },
})
