import { StyleSheet, Text } from 'react-native'
import { colors, text } from '@/theme/tokens'

/** A short error above a screen's main button, announced to screen readers. */
export function FormError({ children }: { children: string }) {
  return (
    <Text accessibilityRole="alert" accessibilityLiveRegion="assertive" style={styles.error}>
      {children}
    </Text>
  )
}

const styles = StyleSheet.create({
  error: { color: colors.danger, fontSize: text.sm, textAlign: 'center' },
})
