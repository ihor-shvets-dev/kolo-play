import { StyleSheet } from 'react-native'
import { colors, text } from '@/theme/tokens'

/** The text style of a rule step, for steps built with `<Trans>` and bold parts. */
export const ruleText = StyleSheet.create({
  text: { flex: 1, color: colors.textMuted, fontSize: text.md, lineHeight: 22 },
  bold: { color: colors.text, fontWeight: '800' },
})
