import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { GAMES, type GameInfo } from '@shared/games/registry'
import { LanguageSwitcher } from '@/components/LanguageSwitcher/LanguageSwitcher'
import { gameTheme } from '@/theme/gameThemes'
import { colors, radius, space, text } from '@/theme/tokens'

/** Games already rebuilt for mobile. The rest follow one by one. */
const MOBILE_READY = new Set<GameInfo['id']>(['crocodile'])

export default function HomeScreen() {
  const { t } = useTranslation()

  return (
    <SafeAreaView style={styles.page} edges={['top', 'left', 'right']}>
      <FlatList
        data={GAMES}
        keyExtractor={(game) => game.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.hero}>
            <LanguageSwitcher />
            <Text accessibilityRole="header" style={styles.title}>
              {t('home.heroTitle')}
            </Text>
            <Text style={styles.subtitle}>{t('home.heroSubtitle')}</Text>
          </View>
        }
        renderItem={({ item: game }) => {
          const ready = MOBILE_READY.has(game.id)
          const players =
            game.maxPlayers === undefined
              ? t('home.playersCountMin', { min: game.minPlayers })
              : t('home.playersCount', { min: game.minPlayers, max: game.maxPlayers })
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: !ready }}
              disabled={!ready}
              onPress={() => router.push(`/games/${game.id}` as const)}
              style={({ pressed }) => [
                styles.card,
                { borderColor: ready ? gameTheme(game.id).accent : colors.border },
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.emoji}>{game.emoji}</Text>
              <View style={styles.cardText}>
                <Text style={styles.name}>{t(`games.${game.id}.name`)}</Text>
                <Text style={styles.meta}>{ready ? players : t('game.comingSoon')}</Text>
              </View>
            </Pressable>
          )
        }}
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  list: { padding: space[4], gap: space[3] },
  hero: { gap: space[3], marginBottom: space[4] },
  title: { color: colors.text, fontSize: text.xxl, fontWeight: '800' },
  subtitle: { color: colors.textMuted, fontSize: text.md, lineHeight: 22 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[4],
    padding: space[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.8 },
  emoji: { fontSize: 32 },
  cardText: { flex: 1, gap: space[1] },
  name: { color: colors.text, fontSize: text.lg, fontWeight: '700' },
  meta: { color: colors.textMuted, fontSize: text.sm },
})
