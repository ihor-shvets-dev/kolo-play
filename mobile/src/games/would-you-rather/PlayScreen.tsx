import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native'
import {
  back,
  currentQuestion,
  finish,
  pick,
  skip,
  turnPlayer,
  type Game,
  type Side,
} from '@shared/games/would-you-rather/wouldYouRather'
import { Screen } from '@/components/Screen/Screen'
import { feedback } from '@/feedback/feedback'
import { useGameTheme } from '@/theme/themeContext'
import { colors, playerColor, radius, space, tapTarget, text } from '@/theme/tokens'

/** How long the picked half grows before the next question. */
const PICK_MS = 560

/** Shorter options get bigger type, so both halves feel full. */
function optionSize(option: string): number {
  if (option.length <= 9) return 44
  if (option.length <= 20) return 34
  if (option.length <= 42) return 26
  return 21
}

interface PlayScreenProps {
  game: Game
  onChange: (game: Game) => void
  onExit: () => void
}

/**
 * One question at a time, one player at a time: the screen splits into two
 * halves, each a big button. The picked half grows, the other fades, then the
 * next player (or question) gets the screen.
 */
export function PlayScreen({ game, onChange, onExit }: PlayScreenProps) {
  const { t } = useTranslation()
  const theme = useGameTheme()
  const [picked, setPicked] = useState<Side | null>(null)
  // 0 is even, 1 means the top half won, -1 the bottom one.
  const [grow] = useState(() => new Animated.Value(0))
  const question = currentQuestion(game)
  const player = turnPlayer(game)
  const turn = `${game.index}-${game.picks.length}`
  const first = game.index === 0 && game.picks.length === 0

  useEffect(() => {
    if (picked === null) return
    Animated.timing(grow, {
      toValue: picked === 'a' ? 1 : -1,
      duration: PICK_MS / 2,
      useNativeDriver: false,
    }).start()
    const timer = setTimeout(() => {
      grow.setValue(0)
      setPicked(null)
      onChange(pick(game, picked))
    }, PICK_MS)
    return () => clearTimeout(timer)
  }, [picked, game, onChange, grow])

  if (!question) return null

  const choose = (side: Side) => {
    if (picked !== null) return
    feedback.tick()
    setPicked(side)
  }
  const onSkip = () => picked === null && onChange(skip(game))
  const onBack = () => picked === null && onChange(back(game))
  const onFinish = () => picked === null && onChange(finish(game))

  const halves = [
    { side: 'a' as const, option: question.a, color: theme.accent, onColor: theme.onCard },
    { side: 'b' as const, option: question.b, color: theme.accent2, onColor: theme.onAccent2 },
  ]

  return (
    <Screen>
      <View style={styles.track}>
        <View
          style={[
            styles.progress,
            { width: `${(game.index / game.deck.length) * 100}%`, backgroundColor: theme.accent2 },
          ]}
        />
      </View>
      <View style={styles.bar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('wouldYouRather.play.exit')}
          onPress={onExit}
          style={styles.round}
        >
          <Text style={styles.roundIcon}>✕</Text>
        </Pressable>
        <View accessibilityRole="header" style={styles.heading}>
          <Text style={styles.meta}>{t(`wouldYouRather.categories.${question.category}`)}</Text>
          <Text numberOfLines={1} style={[styles.turn, { color: playerColor(player) }]}>
            {t('wouldYouRather.play.turn', { name: game.players[player] })}
          </Text>
        </View>
        <Pressable accessibilityRole="button" onPress={onFinish} style={styles.pill}>
          <Text style={styles.pillLabel}>{t('wouldYouRather.play.finish')}</Text>
        </Pressable>
      </View>

      <View style={styles.halves}>
        {halves.map(({ side, option, color, onColor }) => (
          <Animated.View
            key={side}
            style={[
              styles.halfWrap,
              {
                flexGrow: grow.interpolate({
                  inputRange: [-1, 0, 1],
                  outputRange: side === 'a' ? [0.5, 1, 1.7] : [1.7, 1, 0.5],
                }),
                opacity: picked !== null && picked !== side ? 0.35 : 1,
              },
            ]}
          >
            <Pressable
              key={`${side}-${turn}`}
              accessibilityRole="button"
              accessibilityLabel={t('wouldYouRather.play.choose', { option })}
              onPress={() => choose(side)}
              style={({ pressed }) => [
                styles.half,
                { backgroundColor: color },
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[styles.option, { color: onColor, fontSize: optionSize(option) }]}
                adjustsFontSizeToFit
                numberOfLines={5}
              >
                {option}
              </Text>
            </Pressable>
          </Animated.View>
        ))}
        <View pointerEvents="none" style={styles.middle}>
          <Text style={styles.or}>{t('wouldYouRather.play.or')}</Text>
        </View>
      </View>

      <View style={styles.bar}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: first }}
          disabled={first}
          onPress={onBack}
          style={[styles.pill, first && styles.disabled]}
        >
          <Text style={styles.pillLabel}>{t('wouldYouRather.play.back')}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onSkip} style={styles.pill}>
          <Text style={styles.pillLabel}>{t('wouldYouRather.play.skip')}</Text>
        </Pressable>
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  track: {
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  progress: { height: '100%' },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  round: {
    width: tapTarget,
    height: tapTarget,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundIcon: { color: colors.text, fontSize: text.lg, fontWeight: '700' },
  heading: { flex: 1, alignItems: 'center', paddingHorizontal: space[2] },
  turn: { fontSize: text.lg, fontWeight: '900' },
  meta: {
    color: colors.textMuted,
    fontSize: text.sm,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  halves: { flex: 1, gap: space[3] },
  halfWrap: { flexBasis: 0 },
  half: {
    flex: 1,
    borderRadius: radius.card,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space[6],
  },
  pressed: { opacity: 0.85 },
  option: { fontWeight: '900', textAlign: 'center' },
  middle: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  or: {
    color: colors.text,
    backgroundColor: colors.bg,
    borderRadius: radius.full,
    overflow: 'hidden',
    paddingHorizontal: space[4],
    paddingVertical: space[2],
    fontSize: text.md,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  pill: {
    minHeight: tapTarget,
    paddingHorizontal: space[6],
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillLabel: { color: colors.text, fontSize: text.md, fontWeight: '700' },
  disabled: { opacity: 0.4 },
})
