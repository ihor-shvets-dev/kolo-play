import { useTranslation } from 'react-i18next'
import { StyleSheet, Text, View } from 'react-native'
import {
  matches,
  playerMatches,
  type Game,
  type Match,
} from '@shared/games/would-you-rather/wouldYouRather'
import { Button } from '@/components/Button/Button'
import { ScreenLayout } from '@/components/ScreenLayout/ScreenLayout'
import { useGameTheme } from '@/theme/themeContext'
import { colors, playerColor, radius, space, text } from '@/theme/tokens'

interface DoneScreenProps {
  game: Game
  onAgain: () => void
  onMenu: () => void
}

/** Who answered alike: the closest and furthest pair, then each player's best and worst match. */
export function DoneScreen({ game, onAgain, onMenu }: DoneScreenProps) {
  const { t } = useTranslation()
  const theme = useGameTheme()
  const pairs = matches(game)
  const people = playerMatches(game)
  const names = (players: readonly number[]) =>
    players.map((player) => game.players[player]).join(', ')
  const [closest] = pairs
  const furthest = pairs.at(-1)

  const pairCard = (label: string, pair: Match, color: string) => (
    <View style={[styles.card, { borderColor: color }]}>
      <Text style={styles.cardLabel}>{label}</Text>
      <View style={styles.cardRow}>
        <Text style={styles.pairNames}>
          {t('wouldYouRather.done.pair', {
            first: game.players[pair.a],
            second: game.players[pair.b],
          })}
        </Text>
        <Text style={[styles.percent, { color }]}>
          {t('wouldYouRather.done.percent', { percent: pair.percent })}
        </Text>
      </View>
    </View>
  )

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
      {!closest || !furthest ? (
        <Text style={styles.lead}>{t('wouldYouRather.done.empty')}</Text>
      ) : pairs.length === 1 ? (
        pairCard(t('wouldYouRather.done.together'), closest, theme.accent)
      ) : (
        <>
          {pairCard(t('wouldYouRather.done.mostAlike'), closest, theme.accent)}
          {pairCard(t('wouldYouRather.done.leastAlike'), furthest, theme.accent2)}
          <Text style={styles.section}>{t('wouldYouRather.done.perPlayer')}</Text>
          {people.map(({ player, closest: near, furthest: far }) => (
            <View key={player} style={styles.row}>
              <Text style={[styles.name, { color: playerColor(player) }]}>
                {game.players[player]}
              </Text>
              <Text style={styles.match}>
                {t('wouldYouRather.done.closest', {
                  names: names(near.players),
                  percent: near.percent,
                })}
              </Text>
              <Text style={styles.match}>
                {t('wouldYouRather.done.furthest', {
                  names: names(far.players),
                  percent: far.percent,
                })}
              </Text>
            </View>
          ))}
        </>
      )}
    </ScreenLayout>
  )
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: text.xxl, fontWeight: '900', textAlign: 'center' },
  lead: { color: colors.textMuted, fontSize: text.md, textAlign: 'center' },
  card: {
    gap: space[1],
    padding: space[4],
    borderWidth: 1,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  cardLabel: { color: colors.textMuted, fontSize: text.sm, fontWeight: '600' },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  pairNames: { flex: 1, color: colors.text, fontSize: text.lg, fontWeight: '800' },
  percent: { fontSize: text.xl, fontWeight: '900' },
  section: { color: colors.textMuted, fontSize: text.sm, fontWeight: '600', marginTop: space[2] },
  row: { gap: 2, padding: space[4], borderRadius: radius.lg, backgroundColor: colors.surface },
  name: { fontSize: text.md, fontWeight: '800' },
  match: { color: colors.textMuted, fontSize: text.sm },
})
