import { useTranslation } from 'react-i18next'
import { StyleSheet, Text, View } from 'react-native'
import { choices, skippedCount, type Game } from '@shared/games/would-you-rather/wouldYouRather'
import { Button } from '@/components/Button/Button'
import { ScreenLayout } from '@/components/ScreenLayout/ScreenLayout'
import { useGameTheme } from '@/theme/themeContext'
import { colors, radius, space, text } from '@/theme/tokens'

interface DoneScreenProps {
  game: Game
  onAgain: () => void
  onMenu: () => void
}

/** Every answered question, with the side the table picked. */
export function DoneScreen({ game, onAgain, onMenu }: DoneScreenProps) {
  const { t } = useTranslation()
  const theme = useGameTheme()
  const chosen = choices(game)

  return (
    <ScreenLayout
      footer={
        <>
          <Button label={t('wouldYouRather.done.again')} onPress={onAgain} />
          <Button label={t('wouldYouRather.done.menu')} variant="secondary" onPress={onMenu} />
        </>
      }
    >
      <Text accessibilityRole="header" style={styles.title}>
        {t('wouldYouRather.done.title')}
      </Text>
      <Text style={styles.lead}>
        {t('wouldYouRather.done.stats', { chosen: chosen.length, skipped: skippedCount(game) })}
      </Text>
      {chosen.map((choice, index) => (
        <View key={index} style={styles.row}>
          <View
            style={[
              styles.dot,
              { backgroundColor: choice.side === 'a' ? theme.accent : theme.accent2 },
            ]}
          />
          <View style={styles.texts}>
            <Text style={styles.picked}>{choice.picked}</Text>
            <Text style={styles.other}>
              {t('wouldYouRather.done.instead', { other: choice.other })}
            </Text>
          </View>
        </View>
      ))}
    </ScreenLayout>
  )
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: text.xxl, fontWeight: '900', textAlign: 'center' },
  lead: { color: colors.textMuted, fontSize: text.md, textAlign: 'center' },
  row: {
    flexDirection: 'row',
    gap: space[3],
    padding: space[4],
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  dot: { width: 12, height: 12, borderRadius: radius.full, marginTop: 5 },
  texts: { flex: 1, gap: space[1] },
  picked: { color: colors.text, fontSize: text.md, fontWeight: '800' },
  other: { color: colors.textMuted, fontSize: text.sm },
})
