import { useTranslation } from 'react-i18next'
import { StyleSheet, Text, View } from 'react-native'
import { outcome, standings, winners, type Scored } from '@shared/players/scoring'
import { useGameTheme } from '@/theme/themeContext'
import { colors, radius, space, text } from '@/theme/tokens'

const MEDALS = ['🥇', '🥈', '🥉']
const ICONS = { win: '🏆', draw: '🤝', noPoints: '🏁' } as const

export interface ResultPlayer extends Scored {
  name: string
}

interface GameResultsProps {
  players: readonly ResultPlayer[]
  /** A game-specific line under the headline, such as the number of rounds. */
  note?: string
  /** What to show on the right of each row. Defaults to the score. */
  detail?: (player: ResultPlayer) => string
}

/** The end of every individual game: the winner (or a draw), then everyone's place. */
export function GameResults({ players, note, detail }: GameResultsProps) {
  const { t } = useTranslation()
  const { accent } = useGameTheme()
  const result = outcome(players)
  const top = winners(players)
  const topScore = players[top[0] ?? 0]?.score ?? 0
  const names = top.map((index) => players[index]?.name).join(t('results.and'))

  return (
    <View style={styles.results}>
      <Text style={styles.trophy} aria-hidden>
        {ICONS[result]}
      </Text>
      <Text style={[styles.label, { color: accent }]}>{t(`results.${result}.label`)}</Text>
      <Text accessibilityRole="header" style={styles.title}>
        {result === 'noPoints' ? t('results.noPoints.title') : names}
      </Text>
      <Text style={styles.summary}>
        {[t(`results.${result}.summary`, { count: topScore }), note].filter(Boolean).join(' · ')}
      </Text>

      <Text style={styles.tableTitle}>{t('results.table')}</Text>
      {standings(players).map(({ player, place }) => {
        const entry = players[player]
        if (!entry) return null
        return (
          <View key={player} style={[styles.row, top.includes(player) && { borderColor: accent }]}>
            <Text style={styles.place}>
              {result === 'noPoints' ? '–' : (MEDALS[place - 1] ?? place)}
            </Text>
            <Text style={styles.name}>{entry.name}</Text>
            <Text style={styles.score}>{detail ? detail(entry) : entry.score}</Text>
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  results: { gap: space[2] },
  trophy: { fontSize: 56, textAlign: 'center' },
  label: { fontSize: text.sm, fontWeight: '700', textAlign: 'center', textTransform: 'uppercase' },
  title: { color: colors.text, fontSize: text.xl, fontWeight: '800', textAlign: 'center' },
  summary: { color: colors.textMuted, fontSize: text.md, textAlign: 'center' },
  tableTitle: {
    color: colors.textMuted,
    fontSize: text.sm,
    fontWeight: '700',
    marginTop: space[4],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    padding: space[3],
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  place: { width: 28, fontSize: text.lg, textAlign: 'center', color: colors.textMuted },
  name: { flex: 1, color: colors.text, fontSize: text.md, fontWeight: '600' },
  score: { color: colors.text, fontSize: text.lg, fontWeight: '800' },
})
