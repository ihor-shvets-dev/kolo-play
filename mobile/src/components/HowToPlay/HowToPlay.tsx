import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useGameTheme } from '@/theme/themeContext'
import { colors, radius, space, tapTarget, text } from '@/theme/tokens'
import { ruleText } from './ruleText'

interface HowToPlayProps {
  /** Each step is a string or a `<Text>` with bold parts. */
  steps: readonly ReactNode[]
  /** Open on first view, for games whose rules are short. */
  defaultOpen?: boolean
  /** Extra content under the steps, such as a points table. */
  children?: ReactNode
}

/** "How to play": the rules as numbered steps, folded away until asked for. */
export function HowToPlay({ steps, defaultOpen = false, children }: HowToPlayProps) {
  const { t } = useTranslation()
  const theme = useGameTheme()
  const [open, setOpen] = useState(defaultOpen)
  return (
    <View style={styles.box}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={styles.summary}
      >
        <Text style={styles.title}>{t('ui.howToPlay')}</Text>
        <Text style={styles.chevron}>{open ? '−' : '+'}</Text>
      </Pressable>
      {open && (
        <>
          {steps.map((step, index) => (
            <View key={index} style={styles.step}>
              <Text style={[styles.number, { color: theme.accent }]}>{index + 1}</Text>
              {typeof step === 'string' ? <Text style={styles.text}>{step}</Text> : step}
            </View>
          ))}
          {children}
        </>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  box: {
    gap: space[3],
    paddingHorizontal: space[4],
    paddingBottom: space[2],
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  summary: {
    minHeight: tapTarget + 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { color: colors.text, fontSize: text.md, fontWeight: '800' },
  chevron: { color: colors.textMuted, fontSize: text.lg, fontWeight: '700' },
  step: { flexDirection: 'row', gap: space[3] },
  number: { width: 20, fontSize: text.md, fontWeight: '900', textAlign: 'center' },
  text: ruleText.text,
})
