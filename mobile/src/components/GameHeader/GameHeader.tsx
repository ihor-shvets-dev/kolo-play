import { useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useGameTheme } from '@/theme/themeContext'
import { colors, radius, space, tapTarget, text } from '@/theme/tokens'

/**
 * The bar above a game: a back button and the game's name. Drawn by the app
 * instead of the system header, whose back button iOS paints as a white pill.
 */
export function GameHeader({ title, onBack }: { title: string; onBack: () => void }) {
  const { t } = useTranslation()
  const theme = useGameTheme()
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.bar}>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('ui.back')}
          hitSlop={space[2]}
          onPress={onBack}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}
        >
          <Text style={[styles.backIcon, { color: theme.accent }]}>‹</Text>
        </Pressable>
        <Text accessibilityRole="header" numberOfLines={1} style={styles.title}>
          {title}
        </Text>
        <View style={styles.back} />
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.bg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space[2],
    minHeight: tapTarget + space[2],
  },
  back: {
    width: tapTarget,
    height: tapTarget,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { backgroundColor: colors.surface },
  backIcon: { fontSize: 36, lineHeight: 38, marginTop: -4, fontWeight: '600' },
  title: { flex: 1, color: colors.text, fontSize: text.md, fontWeight: '800', textAlign: 'center' },
})
