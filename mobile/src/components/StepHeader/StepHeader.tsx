import { useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useGameTheme } from '@/theme/themeContext'
import { colors, radius, space, tapTarget, text } from '@/theme/tokens'

interface StepHeaderProps {
  title: string
  onBack: () => void
  /** Where this screen sits in the setup, shown as dots and "Step 1 of 3". */
  step?: { current: number; total: number }
}

/** Back button, screen title and setup progress. */
export function StepHeader({ title, onBack, step }: StepHeaderProps) {
  const { t } = useTranslation()
  const theme = useGameTheme()
  return (
    <View style={styles.header}>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('ui.back')}
          onPress={onBack}
          style={styles.back}
        >
          <Text style={styles.backIcon}>‹</Text>
        </Pressable>
        {step && (
          <Text style={styles.count}>
            {t('ui.step', { current: step.current, total: step.total })}
          </Text>
        )}
      </View>
      {step && (
        <View style={styles.dots} aria-hidden>
          {Array.from({ length: step.total }, (_, index) => (
            <View
              key={index}
              style={[styles.dot, index < step.current && { backgroundColor: theme.accent }]}
            />
          ))}
        </View>
      )}
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  header: { gap: space[2] },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: {
    width: tapTarget,
    height: tapTarget,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  backIcon: { color: colors.text, fontSize: 30, lineHeight: 32, marginTop: -2 },
  count: { color: colors.textMuted, fontSize: text.sm, fontWeight: '600' },
  dots: { flexDirection: 'row', gap: space[1] },
  dot: { flex: 1, height: 4, borderRadius: radius.full, backgroundColor: colors.border },
  title: { color: colors.text, fontSize: text.xl, fontWeight: '800' },
})
