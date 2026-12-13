import { StyleSheet, Text, View } from 'react-native'
import { useGameTheme } from '@/theme/themeContext'
import { colors, playerColor, radius, space, text } from '@/theme/tokens'

interface ScoreBoardProps {
  /** Names the list for screen readers, e.g. "Scores". */
  label: string
  players: readonly { name: string; score: number }[]
  /** Points to win. When set, each player gets a bar towards it. */
  target?: number
}

/** Everyone's points during play, in seat order, with the leaders highlighted. */
export function ScoreBoard({ label, players, target }: ScoreBoardProps) {
  const theme = useGameTheme()
  const top = Math.max(0, ...players.map((player) => player.score))
  const perRow = players.length <= 4 ? players.length : Math.ceil(players.length / 2)

  return (
    <View accessibilityLabel={label} style={styles.scores}>
      {players.map((player, index) => {
        const leader = top > 0 && player.score === top
        return (
          <View
            key={index}
            style={[
              styles.chip,
              { flexBasis: `${100 / perRow - 3}%` },
              leader && { borderColor: theme.accent },
            ]}
          >
            <Text style={styles.name} numberOfLines={1}>
              {player.name}
            </Text>
            <Text style={styles.score}>{player.score}</Text>
            {target !== undefined && (
              <View
                aria-hidden
                style={[
                  styles.bar,
                  {
                    width: `${Math.max(0, Math.min(100, (player.score / target) * 100))}%`,
                    backgroundColor: playerColor(index),
                  },
                ]}
              />
            )}
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  scores: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  chip: {
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
    paddingHorizontal: space[2],
    paddingVertical: space[1] + 2,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  name: { flex: 1, color: colors.textMuted, fontSize: text.sm },
  score: { color: colors.text, fontSize: text.md, fontWeight: '800' },
  bar: { position: 'absolute', left: 0, bottom: 0, height: 3 },
})
