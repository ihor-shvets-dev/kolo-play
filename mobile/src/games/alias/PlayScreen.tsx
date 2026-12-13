import { useEffect, useRef, useState, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Animated,
  AppState,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native'
import type { Game, Round } from '@shared/games/alias/alias'
import { Button } from '@/components/Button/Button'
import { Screen } from '@/components/Screen/Screen'
import { feedback } from '@/feedback/feedback'
import { useClock } from '@/hooks/useClock'
import { useGameTheme } from '@/theme/themeContext'
import { colors, radius, space, tapTarget, text } from '@/theme/tokens'
import type { Alias } from './useAlias'

const COUNTDOWN_FROM = 3
const COUNTDOWN_STEP_MS = 700
const LEAVE_MS = 220
/** Seconds left when the timer turns urgent. */
const LOW_TIME = 10
const PUCK = 250

/** Long words get a smaller font so they always fit in the circle. */
function wordSize(word: string): number {
  if (word.length <= 7) return 40
  if (word.length <= 11) return 32
  if (word.length <= 16) return 26
  return 21
}

function formatTime(ms: number): string {
  const seconds = Math.ceil(ms / 1000)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

interface SwipeState {
  canAnswer: boolean
  commit: (guessed: boolean) => void
  reach: number
  height: number
}

/**
 * Drags the word circle up or down. A long enough drag, or a quick flick,
 * answers; anything shorter springs back. Reads the screen's latest state
 * through `latest`, because the handlers are created only once.
 */
function createSwipe(latest: RefObject<SwipeState>, offset: Animated.Value) {
  const springBack = () => Animated.spring(offset, { toValue: 0, useNativeDriver: true }).start()
  return PanResponder.create({
    onStartShouldSetPanResponder: () => latest.current.canAnswer,
    onMoveShouldSetPanResponder: () => latest.current.canAnswer,
    onPanResponderMove: (_, gesture) => {
      const limit = latest.current.height / 2 - 30
      offset.setValue(Math.max(-limit, Math.min(limit, gesture.dy)))
    },
    onPanResponderRelease: (_, gesture) => {
      const { reach, commit } = latest.current
      if (gesture.dy <= -reach || (gesture.vy < -0.8 && gesture.dy < -35)) commit(true)
      else if (gesture.dy >= reach || (gesture.vy > 0.8 && gesture.dy > 35)) commit(false)
      else springBack()
    },
    onPanResponderTerminate: springBack,
  })
}

/**
 * The round itself: a 3-2-1 countdown, then words in a circle that the
 * explaining player swipes up (got it) or down (skip) until the clock runs out.
 * The buttons above and below the circle do the same as swiping.
 */
export function PlayScreen({ game, round, alias }: { game: Game; round: Round; alias: Alias }) {
  const { t } = useTranslation()
  const theme = useGameTheme()
  const { settings } = game
  const team = game.teams[game.turn]
  const [count, setCount] = useState(COUNTDOWN_FROM)
  const [paused, setPaused] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [height, setHeight] = useState(400)
  const [offset] = useState(() => new Animated.Value(0))

  const counting = count > 0
  const isLastWord = round.stage === 'lastWord'
  const canAnswer = !counting && !paused && !leaving && round.current !== null
  const running = !counting && !paused && !leaving && round.stage === 'play'
  const remaining = useClock(settings.duration * 1000, running)
  const seconds = Math.ceil(remaining / 1000)
  const low = !isLastWord && seconds <= LOW_TIME
  const haptics = settings.sound
  const reach = height * 0.22

  // 3, 2, 1, go.
  useEffect(() => {
    if (count === 0) return
    const timer = setTimeout(() => {
      if (count === 1 && haptics) feedback.go()
      setCount(count - 1)
    }, COUNTDOWN_STEP_MS)
    return () => clearTimeout(timer)
  }, [count, haptics])

  // Tap through the last seconds, then keep the last word on screen.
  const { timeUp } = alias
  useEffect(() => {
    if (!running) return
    if (seconds <= 0) {
      if (haptics) feedback.timeUp()
      timeUp()
    } else if (seconds <= 3 && haptics) {
      feedback.tick()
    }
  }, [seconds, running, haptics, timeUp])

  // A phone call or a switched app should not eat the team's time.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active' && count === 0) setPaused(true)
    })
    return () => subscription.remove()
  }, [count])

  const commit = (guessed: boolean) => {
    if (!canAnswer) return
    if (haptics) (guessed ? feedback.guessed : feedback.skipped)()
    setLeaving(true)
    Animated.timing(offset, {
      toValue: guessed ? -height / 2 : height / 2,
      duration: LEAVE_MS,
      useNativeDriver: true,
    }).start(() => {
      alias.answer(guessed)
      offset.setValue(0)
      setLeaving(false)
    })
  }

  // The swipe handlers are created once, so they read the latest state through a ref.
  const latest = useRef<SwipeState>({ canAnswer, commit, reach, height })
  useEffect(() => {
    latest.current = { canAnswer, commit, reach, height }
  })
  // oxlint-disable-next-line react/refs -- the ref is read only inside the gesture handlers
  const [swipe] = useState(() => createSwipe(latest, offset))

  const up = offset.interpolate({
    inputRange: [-reach, 0],
    outputRange: [1, 0.35],
    extrapolate: 'clamp',
  })
  const down = offset.interpolate({
    inputRange: [0, reach],
    outputRange: [0.35, 1],
    extrapolate: 'clamp',
  })
  const guessed = round.words.filter((entry) => entry.guessed).length
  const word = round.current ?? ''

  return (
    <Screen>
      <View style={styles.top}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('alias.play.pause')}
          accessibilityState={{ disabled: counting }}
          disabled={counting}
          onPress={() => setPaused(true)}
          style={styles.iconButton}
        >
          <Text style={styles.icon}>❚❚</Text>
        </Pressable>
        <Text
          accessibilityRole="timer"
          style={[
            styles.timer,
            low && { color: colors.danger },
            isLastWord && { color: theme.accent, fontSize: text.lg },
          ]}
        >
          {isLastWord ? t('alias.play.lastWord') : formatTime(remaining)}
        </Text>
        <View style={styles.tally}>
          <Text
            accessibilityLabel={`${t('alias.play.guessedCount')}: ${guessed}`}
            style={[styles.tallyNumber, { color: theme.accent2 }]}
          >
            {guessed}
          </Text>
          <Text
            accessibilityLabel={`${t('alias.play.skippedCount')}: ${round.words.length - guessed}`}
            style={[styles.tallyNumber, { color: theme.accent }]}
          >
            {round.words.length - guessed}
          </Text>
        </View>
      </View>
      <View style={styles.timeBar} aria-hidden>
        <View
          style={[
            styles.timeFill,
            {
              width: `${isLastWord ? 0 : (remaining / (settings.duration * 1000)) * 100}%`,
              backgroundColor: low ? colors.danger : theme.accent,
            },
          ]}
        />
      </View>

      <View
        style={styles.stage}
        onLayout={(event: LayoutChangeEvent) => setHeight(event.nativeEvent.layout.height)}
      >
        <Animated.View style={{ opacity: up }}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !canAnswer }}
            disabled={!canAnswer}
            onPress={() => commit(true)}
            style={[styles.zone, { backgroundColor: theme.accent2 }]}
          >
            <Text style={[styles.zoneLabel, { color: theme.onAccent2 }]}>
              ↑ {t('alias.play.guessed')}
            </Text>
          </Pressable>
        </Animated.View>

        <View style={styles.middle}>
          <Animated.View
            {...swipe.panHandlers}
            accessibilityHint={t('alias.play.swipeHint')}
            style={[
              styles.puck,
              { backgroundColor: theme.card, transform: [{ translateY: offset }] },
            ]}
          >
            <Text style={[styles.chevron, { color: theme.onCard }]}>⌃</Text>
            <Text
              accessibilityLiveRegion="polite"
              style={[styles.word, { color: theme.onCard, fontSize: wordSize(word) }]}
              adjustsFontSizeToFit
              numberOfLines={3}
            >
              {counting ? '' : word}
            </Text>
            <Text style={[styles.chevron, { color: theme.onCard }]}>⌄</Text>
          </Animated.View>
        </View>

        <Animated.View style={{ opacity: down }}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !canAnswer }}
            disabled={!canAnswer}
            onPress={() => commit(false)}
            style={[styles.zone, { backgroundColor: theme.accent }]}
          >
            <Text style={[styles.zoneLabel, { color: theme.onAccent }]}>
              ↓ {t('alias.play.skip')}
            </Text>
          </Pressable>
        </Animated.View>
      </View>

      {counting && (
        <View style={styles.overlay}>
          <Text accessibilityLiveRegion="assertive" style={[styles.count, { color: theme.accent }]}>
            {count}
          </Text>
          <Text style={styles.muted}>{t('alias.play.explainingTeam', { team: team?.name })}</Text>
        </View>
      )}
      {paused && (
        <View style={styles.overlay} accessibilityViewIsModal>
          <Text accessibilityRole="header" style={styles.overlayTitle}>
            {t('alias.play.paused')}
          </Text>
          <View style={styles.overlayActions}>
            <Button label={t('alias.play.resume')} onPress={() => setPaused(false)} />
            <Button
              label={t('alias.play.endRound')}
              variant="secondary"
              onPress={() => {
                setPaused(false)
                alias.endRound()
              }}
            />
          </View>
        </View>
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  iconButton: {
    width: tapTarget,
    height: tapTarget,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  icon: { color: colors.text, fontSize: text.sm, fontWeight: '900' },
  timer: {
    flex: 1,
    color: colors.text,
    fontSize: text.xl,
    fontWeight: '900',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  tally: { flexDirection: 'row', gap: space[3], minWidth: tapTarget, justifyContent: 'flex-end' },
  tallyNumber: { fontSize: text.lg, fontWeight: '900' },
  timeBar: {
    height: 6,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  timeFill: { height: 6, borderRadius: radius.full },
  stage: { flex: 1, gap: space[3] },
  zone: {
    minHeight: 64,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoneLabel: { fontSize: text.lg, fontWeight: '900' },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  puck: {
    width: PUCK,
    height: PUCK,
    borderRadius: PUCK / 2,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: space[4],
    paddingHorizontal: space[6],
  },
  chevron: { fontSize: text.xl, opacity: 0.5, fontWeight: '900' },
  word: { fontWeight: '900', textAlign: 'center' },
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[4],
    padding: space[6],
    backgroundColor: colors.bg,
  },
  count: { fontSize: 120, fontWeight: '900' },
  muted: { color: colors.textMuted, fontSize: text.md, textAlign: 'center' },
  overlayTitle: { color: colors.text, fontSize: text.xl, fontWeight: '900' },
  overlayActions: { alignSelf: 'stretch', gap: space[2] },
})
