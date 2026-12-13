import type { ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useGameTheme } from '@/theme/themeContext'
import { colors, space } from '@/theme/tokens'

/**
 * The page behind every screen: the gray-black base with the current game's
 * glow, a wide light from below and a smaller one in the top left corner.
 */
export function Screen({ children, padded = true }: { children: ReactNode; padded?: boolean }) {
  const theme = useGameTheme()
  return (
    <SafeAreaView
      edges={['bottom', 'left', 'right']}
      style={[
        styles.page,
        padded && styles.padded,
        {
          experimental_backgroundImage: `radial-gradient(circle at 0% 0%, ${theme.glowTop} 0%, transparent 45%), radial-gradient(ellipse at 50% 100%, ${theme.glow} 0%, transparent 70%)`,
        },
      ]}
    >
      {children}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg, gap: space[3] },
  padded: { padding: space[4] },
})
