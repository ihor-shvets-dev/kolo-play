import { StyleSheet, Text, View } from 'react-native'
import { ranking, type Game } from '@shared/games/alias/alias'
import { colors, playerColor, radius, space, text } from '@/theme/tokens'
import { formatScore } from './formatScore'

interface ScoreboardProps {
  game: Game
  /** Team to mark with `tag`, e.g. the one explaining or the winner. */
  highlight?: number | null
  tag?: string
  /** Sort by score instead of turn order. */
  sorted?: boolean
}

/** Teams with their scores and a bar towards the target. */
export function Scoreboard({ game, highlight = null, tag, sorted = false }: ScoreboardProps) {
  const order = sorted ? ranking(game) : game.teams.map((_, index) => index)
  return (
    <View style={styles.board}>
      {order.map((index) => {
        const team = game.teams[index]
        if (!team) return null
        const progress = Math.max(0, Math.min(1, team.score / game.settings.target))
        return (
          <View key={index} style={styles.row}>
            <View style={styles.line}>
              <View style={[styles.dot, { backgroundColor: playerColor(team.color) }]} />
              <Text style={styles.name} numberOfLines={1}>
                {team.name}
              </Text>
              {index === highlight && tag && (
                <Text style={[styles.tag, { color: playerColor(team.color) }]}>{tag}</Text>
              )}
              <Text style={styles.score}>{formatScore(team.score)}</Text>
            </View>
            <View style={styles.track} aria-hidden>
              <View
                style={[
                  styles.fill,
                  { width: `${progress * 100}%`, backgroundColor: playerColor(team.color) },
                ]}
              />
            </View>
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  board: { gap: space[2] },
  row: {
    gap: space[2],
    padding: space[3],
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  line: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  dot: { width: 12, height: 12, borderRadius: radius.full },
  name: { flex: 1, color: colors.text, fontSize: text.md, fontWeight: '700' },
  tag: { fontSize: 12, fontWeight: '800', textTransform: 'uppercase' },
  score: { color: colors.text, fontSize: text.lg, fontWeight: '900' },
  track: {
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  fill: { height: 4 },
})
