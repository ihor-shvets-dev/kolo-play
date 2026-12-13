import type { ReactNode } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { Screen } from '@/components/Screen/Screen'
import { space } from '@/theme/tokens'

interface ScreenLayoutProps {
  /** Usually a `StepHeader`, above the content. */
  header?: ReactNode
  /** Main actions, kept at the bottom of the screen. */
  footer?: ReactNode
  children: ReactNode
}

/** The frame of every setup and menu screen: header, scrolling content, actions at the bottom. */
export function ScreenLayout({ header, footer, children }: ScreenLayoutProps) {
  return (
    <Screen>
      {header}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
      {footer && <View style={styles.footer}>{footer}</View>}
    </Screen>
  )
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { gap: space[4], paddingBottom: space[4] },
  footer: { gap: space[2] },
})
