import { useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LEVELS } from '@shared/games/crocodile/crocodile'
import { Button } from '@/components/Button/Button'
import { useCrocodile } from './useCrocodile'
import { gameTheme } from '@/theme/gameThemes'
import { colors, radius, space, tapTarget, text } from '@/theme/tokens'

const theme = gameTheme('crocodile')

/** Long words get a smaller font so they always fit on the card. */
function wordSize(word: string): number {
  if (word.length <= 6) return 56
  if (word.length <= 10) return 44
  if (word.length <= 18) return 34
  return 26
}

export function CrocodileScreen() {
  const { t } = useTranslation()
  const game = useCrocodile()
  const { level, score, current } = game.state
  const isOpen = current !== null

  return (
    <SafeAreaView style={styles.page} edges={['bottom', 'left', 'right']}>
      <View style={styles.levels} accessibilityLabel={t('crocodile.levels.label')}>
        {LEVELS.map((option) => {
          const selected = option === level
          return (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => game.chooseLevel(option)}
              style={[styles.level, selected && { backgroundColor: theme.accent }]}
            >
              <Text style={[styles.levelLabel, selected && { color: theme.onAccent }]}>
                {t(`crocodile.levels.${option}`)}
              </Text>
            </Pressable>
          )
        })}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          isOpen
            ? t('crocodile.card.wordLabel', { word: current })
            : t('crocodile.card.closedLabel')
        }
        accessibilityLiveRegion="polite"
        onPress={game.reveal}
        style={[styles.card, { backgroundColor: isOpen ? theme.cardDeep : theme.card }]}
      >
        {isOpen ? (
          <>
            <Text style={styles.levelName}>{t(`crocodile.levelName.${level}`)}</Text>
            <Text
              style={[styles.word, { fontSize: wordSize(current) }]}
              adjustsFontSizeToFit
              numberOfLines={3}
            >
              {current}
            </Text>
          </>
        ) : (
          <>
            <Text style={styles.croc}>🐊</Text>
            <Text style={styles.hint}>{t('crocodile.card.hint')}</Text>
            <Text style={styles.note}>{t('crocodile.card.note')}</Text>
          </>
        )}
      </Pressable>

      <View style={styles.actions}>
        {isOpen && (
          <>
            <Button
              label={t('crocodile.guessed')}
              accent={theme.accent}
              onAccent={theme.onAccent}
              onPress={game.markGuessed}
            />
            <Button label={t('crocodile.skip')} variant="secondary" onPress={game.skip} />
          </>
        )}
      </View>

      <View style={styles.footer}>
        <Text style={styles.score}>{t('crocodile.score', { score })}</Text>
        <Button label={t('crocodile.reset')} variant="ghost" onPress={game.reset} />
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, padding: space[4], gap: space[4], backgroundColor: colors.bg },
  levels: {
    flexDirection: 'row',
    padding: space[1],
    gap: space[1],
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  level: {
    flex: 1,
    minHeight: tapTarget,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelLabel: { color: colors.textMuted, fontSize: text.sm, fontWeight: '700' },
  card: {
    flex: 1,
    borderRadius: radius.card,
    padding: space[6],
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[3],
  },
  croc: { fontSize: 72 },
  hint: { color: theme.onCard, fontSize: text.lg, fontWeight: '700', textAlign: 'center' },
  note: { color: theme.onCard, opacity: 0.75, fontSize: text.sm, textAlign: 'center' },
  levelName: { color: theme.onCard, opacity: 0.75, fontSize: text.sm, fontWeight: '700' },
  word: { color: theme.onCard, fontWeight: '800', textAlign: 'center' },
  actions: { gap: space[3], minHeight: tapTarget * 2 + space[3] },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  score: { color: colors.textMuted, fontSize: text.md },
})
