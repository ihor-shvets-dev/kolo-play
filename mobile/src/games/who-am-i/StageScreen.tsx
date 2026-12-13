import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native'
import {
  countGuessed,
  formatTime,
  wordAt,
  type Answer,
  type Mode,
} from '@shared/games/who-am-i/whoAmI'
import { Screen } from '@/components/Screen/Screen'
import { feedback } from '@/feedback/feedback'
import { useElapsed } from '@/hooks/useElapsed'
import { useVerticalSwipe } from '@/hooks/useVerticalSwipe'
import { useGameTheme } from '@/theme/themeContext'
import { colors, radius, space, tapTarget, text } from '@/theme/tokens'

const COUNTDOWN_FROM = 3
const COUNTDOWN_STEP_MS = 1000
/** How long "Got it!" or "Skip" covers the screen before the next word. */
const FLASH_MS = 550
/** How long the end of a round stays on screen before the result. */
const END_MS = 1300
const LOW_TIME = 10
const SWIPE_REACH = 90

type Flash = { tone: 'ok' | 'bad' | 'end'; text: string }

interface StageScreenProps {
  mode: Mode
  deck: string[]
  /** Round length in seconds, for the fast mode. */
  duration: number
  onFinishFast: (answers: Answer[]) => void
  onFinishYesNo: (word: string, guessed: boolean, ms: number) => void
  onQuit: () => void
}

/** Long words get a smaller font so they fit on the card. */
function wordSize(word: string): number {
  const longest = Math.max(4, ...word.split(/[\s-]/).map((part) => part.length))
  return Math.max(26, Math.min(56, Math.floor(560 / longest)))
}

/**
 * The round itself, shown to the other players. A 3-2-1 countdown, then either
 * a timer and a swipeable card (fast) or a stopwatch and two big buttons (yes or no).
 */
export function StageScreen(props: StageScreenProps) {
  const { mode, deck, duration, onFinishFast, onFinishYesNo, onQuit } = props
  const { t } = useTranslation()
  const theme = useGameTheme()
  const [count, setCount] = useState(COUNTDOWN_FROM)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [flash, setFlash] = useState<Flash | null>(null)
  /** Fast mode: the round was ended early with the close button. */
  const [ended, setEnded] = useState(false)
  /** Yes or no: how the single word went. */
  const [outcome, setOutcome] = useState<{ guessed: boolean; ms: number } | null>(null)

  const fast = mode === 'fast'
  const counting = count > 0
  const limit = fast ? duration * 1000 : Infinity
  const elapsed = useElapsed(!counting && !ended && outcome === null, limit)
  const timeUp = elapsed >= limit
  // When time runs out, the word on screen can still be guessed: the round ends after it.
  const lastWord = timeUp && !ended && answers.length <= index
  const over = ended || (timeUp && !lastWord)
  const running = !counting && !over && outcome === null
  const seconds = Math.ceil((limit - elapsed) / 1000)
  const word = wordAt(deck, index)
  const canAnswer = running && flash === null
  const shown: Flash | null = over ? { tone: 'end', text: t('whoAmI.stage.timeUp') } : flash

  const answer = (guessed: boolean) => {
    if (!canAnswer) return
    ;(guessed ? feedback.guessed : feedback.skipped)()
    const missed = fast ? 'whoAmI.stage.skippedFlash' : 'whoAmI.stage.notGuessedFlash'
    setFlash({
      tone: guessed ? 'ok' : 'bad',
      text: t(guessed ? 'whoAmI.stage.guessedFlash' : missed),
    })
    if (fast) setAnswers([...answers, { word, guessed }])
    else setOutcome({ guessed, ms: elapsed })
  }
  const swipe = useVerticalSwipe({
    enabled: canAnswer && fast,
    reach: SWIPE_REACH,
    onSwipe: answer,
  })

  // 3, 2, 1, go.
  useEffect(() => {
    if (count === 0) return
    const timer = setTimeout(() => {
      if (count === 1) feedback.go()
      setCount(count - 1)
    }, COUNTDOWN_STEP_MS)
    return () => clearTimeout(timer)
  }, [count])

  // Fast mode: after "Got it!" or "Skip", show the next word on a card back in the middle.
  const { offset } = swipe
  useEffect(() => {
    if (!fast || flash === null || over) return
    const timer = setTimeout(() => {
      setFlash(null)
      setIndex((at) => at + 1)
      offset.setValue(0)
    }, FLASH_MS)
    return () => clearTimeout(timer)
  }, [fast, flash, over, offset])

  // The last three seconds tap.
  useEffect(() => {
    if (fast && running && !timeUp && seconds <= 3) feedback.tick()
  }, [fast, running, timeUp, seconds])

  useEffect(() => {
    if (timeUp || ended) feedback.timeUp()
  }, [timeUp, ended])

  // Leave the end of the round on screen for a moment, then show the result.
  useEffect(() => {
    if (!over) return
    // A word still on screen when the round ends counts as skipped.
    const final = answers.length > index ? answers : [...answers, { word, guessed: false }]
    const timer = setTimeout(() => onFinishFast(final), END_MS)
    return () => clearTimeout(timer)
  }, [over, answers, index, word, onFinishFast])
  useEffect(() => {
    if (outcome === null) return
    const timer = setTimeout(() => onFinishYesNo(word, outcome.guessed, outcome.ms), END_MS)
    return () => clearTimeout(timer)
  }, [outcome, word, onFinishYesNo])

  const quit = () => {
    if (fast && running) setEnded(true)
    else if (!over && outcome === null) onQuit()
  }

  const shownWord = counting ? '' : word
  const flashColor =
    shown?.tone === 'ok'
      ? colors.successFill
      : shown?.tone === 'bad'
        ? colors.dangerFill
        : theme.cardDeep

  return (
    <Screen>
      <View style={styles.hud}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('whoAmI.stage.end')}
          onPress={quit}
          style={styles.quit}
        >
          <Text style={styles.quitIcon}>✕</Text>
        </Pressable>
        <Text
          accessibilityRole="timer"
          style={[styles.clock, fast && seconds <= LOW_TIME && { color: colors.danger }]}
        >
          {fast ? formatTime(seconds * 1000) : formatTime(elapsed)}
        </Text>
        <Text
          accessibilityLabel={
            fast ? `${t('whoAmI.stage.score')}: ${countGuessed(answers)}` : undefined
          }
          style={[styles.score, { color: theme.accent2 }]}
        >
          {fast ? countGuessed(answers) : ''}
        </Text>
      </View>
      {lastWord && (
        <Text
          accessibilityLiveRegion="assertive"
          style={[styles.lastWord, { color: colors.danger }]}
        >
          {t('whoAmI.stage.lastWord')}
        </Text>
      )}

      {fast ? (
        <View style={styles.stage}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !canAnswer }}
            disabled={!canAnswer}
            onPress={() => answer(true)}
            style={styles.hint}
          >
            <Text style={styles.hintLabel}>↑ {t('whoAmI.stage.guessed')}</Text>
          </Pressable>
          <Animated.View
            {...swipe.panHandlers}
            accessibilityHint={t('whoAmI.stage.swipeHint')}
            style={[
              styles.card,
              { backgroundColor: theme.card, transform: [{ translateY: offset }] },
            ]}
          >
            <Text
              accessibilityLiveRegion="polite"
              style={[styles.word, { color: theme.onCard, fontSize: wordSize(shownWord) }]}
              adjustsFontSizeToFit
              numberOfLines={3}
            >
              {shownWord}
            </Text>
          </Animated.View>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !canAnswer }}
            disabled={!canAnswer}
            onPress={() => answer(false)}
            style={styles.hint}
          >
            <Text style={styles.hintLabel}>↓ {t('whoAmI.stage.skip')}</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.stage}>
          <View style={[styles.card, { backgroundColor: theme.accent2 }]}>
            <Text
              accessibilityLiveRegion="polite"
              style={[styles.word, { color: theme.onAccent2, fontSize: wordSize(shownWord) }]}
              adjustsFontSizeToFit
              numberOfLines={3}
            >
              {shownWord}
            </Text>
          </View>
          <View style={styles.zones}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: !canAnswer }}
              disabled={!canAnswer}
              onPress={() => answer(false)}
              style={[styles.zone, { backgroundColor: colors.dangerFill }]}
            >
              <Text style={styles.zoneLabel}>{t('whoAmI.stage.giveUp')}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: !canAnswer }}
              disabled={!canAnswer}
              onPress={() => answer(true)}
              style={[styles.zone, { backgroundColor: colors.successFill }]}
            >
              <Text style={styles.zoneLabel}>{t('whoAmI.stage.guessedFlash')}</Text>
            </Pressable>
          </View>
        </View>
      )}

      {shown && (
        <View style={[styles.overlay, { backgroundColor: flashColor }]}>
          <Text accessibilityLiveRegion="assertive" style={styles.flash}>
            {shown.text}
          </Text>
        </View>
      )}
      {counting && (
        <View style={[styles.overlay, { backgroundColor: colors.bg }]}>
          <Text style={styles.turnHint}>{t('whoAmI.stage.turn')}</Text>
          <Text accessibilityLiveRegion="assertive" style={[styles.count, { color: theme.accent }]}>
            {count}
          </Text>
        </View>
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({
  hud: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  lastWord: { fontSize: text.lg, fontWeight: '800', textAlign: 'center' },
  quit: {
    width: tapTarget,
    height: tapTarget,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  quitIcon: { color: colors.textMuted, fontSize: text.md },
  clock: {
    flex: 1,
    color: colors.text,
    fontSize: text.xl,
    fontWeight: '900',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  score: { minWidth: tapTarget, fontSize: text.xl, fontWeight: '900', textAlign: 'right' },
  stage: { flex: 1, gap: space[3] },
  hint: {
    minHeight: tapTarget + 8,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  hintLabel: { color: colors.text, fontSize: text.lg, fontWeight: '800' },
  card: {
    flex: 1,
    borderRadius: radius.card,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space[6],
  },
  word: { fontWeight: '900', textAlign: 'center' },
  zones: { flexDirection: 'row', gap: space[3] },
  zone: {
    flex: 1,
    height: 96,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoneLabel: { color: colors.onFeedback, fontSize: text.lg, fontWeight: '900' },
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[4],
    padding: space[6],
  },
  flash: { color: colors.onFeedback, fontSize: 48, fontWeight: '900', textAlign: 'center' },
  turnHint: { color: colors.textMuted, fontSize: text.lg, textAlign: 'center' },
  count: { fontSize: 120, fontWeight: '900' },
})
