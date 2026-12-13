import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native'
import { formatNumber } from '@shared/games/whos-closer/numberInput'
import { layoutRuler, type RulerMark } from '@shared/games/whos-closer/ruler'
import {
  correctAnswer,
  distance,
  isOver,
  leaders,
  type Game,
} from '@shared/games/whos-closer/whosCloser'
import { Button } from '@/components/Button/Button'
import { PlayerAvatar } from '@/components/PlayerAvatar/PlayerAvatar'
import { useGameTheme } from '@/theme/themeContext'
import { colors, playerColor, radius, space, text } from '@/theme/tokens'
import { useShownQuestion } from './useShownQuestion'
import type { WhosCloser } from './useWhosCloser'

interface RevealProps {
  game: Game
  actions: WhosCloser
  onAskEnd: () => void
}

/** The real answer, everyone's guesses on a number line, points and what's next. */
export function RevealScreen({ game, actions, onAskEnd }: RevealProps) {
  const { t } = useTranslation()
  const theme = useGameTheme()
  const question = useShownQuestion(game.question)
  const correct = game.question ? correctAnswer(game.question) : 0
  const over = isOver(game)
  const format = (value: number) => formatNumber(value, question.locale)
  const winners = leaders(game)
    .map((index) => game.players[index]?.name)
    .join(', ')

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.revealQuestion}>{question.text}</Text>
        <View style={styles.truth}>
          <Text style={styles.muted}>{t('whosCloser.reveal.correct')}</Text>
          <Text accessibilityRole="header" style={[styles.truthNumber, { color: theme.accent2 }]}>
            {format(correct)}
          </Text>
          {question.unit ? <Text style={styles.muted}>{question.unit}</Text> : null}
        </View>
        {question.fact ? <Text style={styles.revealQuestion}>💡 {question.fact}</Text> : null}

        {game.mode === 'moreLess' ? (
          <MoreLessResult game={game} correct={correct} format={format} />
        ) : (
          <ClosestResult game={game} correct={correct} format={format} />
        )}

        {over && (
          <Text style={[styles.banner, { color: theme.accent2 }]}>
            {t('whosCloser.reveal.reached', { names: winners, target: game.target })}
          </Text>
        )}
      </ScrollView>

      <View style={styles.footer}>
        {over ? (
          <Button label={t('whosCloser.reveal.toWinner')} onPress={actions.endGame} />
        ) : (
          <>
            <Button label={t('whosCloser.reveal.continue')} onPress={actions.nextRound} />
            <Button label={t('whosCloser.reveal.finish')} variant="ghost" onPress={onAskEnd} />
          </>
        )}
      </View>
    </View>
  )
}

interface ResultProps {
  game: Game
  correct: number
  format: (value: number) => string
}

function ClosestResult({ game, correct, format }: ResultProps) {
  const { t } = useTranslation()
  const answerOf = (player: number) => game.answers[player] ?? 0
  const answered = game.order.filter((player) => typeof game.answers[player] === 'number')
  const passed = game.order.filter((player) => game.answers[player] === null)
  const sorted = [...answered].sort(
    (a, b) => distance(answerOf(a), correct) - distance(answerOf(b), correct),
  )
  const label = (points: number) =>
    points === 2
      ? t('whosCloser.reveal.bullseye')
      : points === 1
        ? t('whosCloser.reveal.closest')
        : points === -1
          ? t('whosCloser.reveal.furthest')
          : ''

  return (
    <>
      {answered.length > 0 && (
        <Ruler
          game={game}
          correct={correct}
          marks={answered.map((player) => ({ id: player, value: answerOf(player) }))}
        />
      )}
      <Text accessibilityRole="header" style={styles.sectionTitle}>
        {t('whosCloser.reveal.answers')}
      </Text>
      {sorted.map((player) => {
        const points = game.points[player] ?? 0
        const note = label(points)
        const gap = t('whosCloser.reveal.gap', { gap: format(distance(answerOf(player), correct)) })
        return (
          <ResultRow
            key={player}
            game={game}
            player={player}
            detail={note ? `${gap} · ${note}` : gap}
            answer={format(answerOf(player))}
            points={points}
          />
        )
      })}
      {passed.map((player) => (
        <ResultRow
          key={player}
          game={game}
          player={player}
          detail={t('whosCloser.reveal.passed')}
          points={0}
          faded
        />
      ))}
    </>
  )
}

function MoreLessResult({ game, correct, format }: ResultProps) {
  const { t } = useTranslation()
  const [numberTeam = 0, judgingTeam = 1] = game.order
  const claim = game.answers[numberTeam] ?? 0
  const judgedRight = (game.points[judgingTeam] ?? 0) > 0
  const exact = distance(claim, correct) === 0
  const teamName = (index: number) => game.players[index]?.name ?? ''

  const verdict = judgedRight
    ? t('whosCloser.reveal.verdictRight', { team: teamName(judgingTeam) })
    : exact
      ? t('whosCloser.reveal.verdictExact', { team: teamName(numberTeam) })
      : t('whosCloser.reveal.verdictWrong', { team: teamName(numberTeam) })

  return (
    <>
      <Ruler
        game={game}
        correct={correct}
        marks={[{ id: numberTeam, value: claim }]}
        padding={0.15}
      />
      <Text style={[styles.verdict, { color: judgedRight ? colors.success : colors.danger }]}>
        {verdict}
      </Text>
      <Text accessibilityRole="header" style={styles.sectionTitle}>
        {t('whosCloser.reveal.round')}
      </Text>
      <ResultRow
        game={game}
        player={numberTeam}
        detail={t('whosCloser.reveal.enteredNumber')}
        answer={format(claim)}
        points={game.points[numberTeam] ?? 0}
      />
      <ResultRow
        game={game}
        player={judgingTeam}
        detail={t('whosCloser.reveal.chose')}
        answer={
          game.direction === 'more'
            ? t('whosCloser.reveal.moreArrow')
            : t('whosCloser.reveal.lessArrow')
        }
        points={game.points[judgingTeam] ?? 0}
      />
    </>
  )
}

function ResultRow(props: {
  game: Game
  player: number
  detail: string
  answer?: string
  points: number
  faded?: boolean
}) {
  const name = props.game.players[props.player]?.name ?? ''
  const { points } = props
  return (
    <View style={[styles.row, props.faded && styles.faded]}>
      <PlayerAvatar name={name} index={props.player} size="sm" />
      <View style={styles.rowInfo}>
        <Text style={styles.rowName}>{name}</Text>
        <Text style={styles.muted}>{props.detail}</Text>
      </View>
      {props.answer && <Text style={styles.rowAnswer}>{props.answer}</Text>}
      <Text
        style={[
          styles.points,
          points > 0 && { color: colors.success },
          points < 0 && { color: colors.danger },
        ]}
      >
        {points > 0 ? `+${points}` : points < 0 ? `−${-points}` : '0'}
      </Text>
    </View>
  )
}

/** Marks slide from the correct answer to each guess, so the gap is easy to see. */
function Ruler(props: { game: Game; correct: number; marks: RulerMark[]; padding?: number }) {
  const theme = useGameTheme()
  const layout = layoutRuler(props.marks, props.correct, props.padding)
  const [width, setWidth] = useState(0)
  const [spread] = useState(() => new Animated.Value(0))

  useEffect(() => {
    Animated.timing(spread, { toValue: 1, duration: 600, useNativeDriver: false }).start()
  }, [spread])

  const at = (position: number) => (position / 100) * width
  const top = 40 + Math.max(0, ...layout.marks.map((mark) => mark.level)) * 26

  return (
    <View
      aria-hidden
      style={[styles.ruler, { height: top + 40 }]}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      <View style={[styles.axis, { top: top + 14 }]} />
      <View
        style={[
          styles.goal,
          { left: at(layout.goal) - 2, top: top - 4, backgroundColor: theme.accent2 },
        ]}
      />
      {width > 0 &&
        layout.marks.map((mark) => {
          const name = props.game.players[mark.id]?.name ?? ''
          return (
            <Animated.View
              key={mark.id}
              style={[
                styles.mark,
                {
                  top: top - mark.level * 26,
                  backgroundColor: playerColor(mark.id),
                  left: spread.interpolate({
                    inputRange: [0, 1],
                    outputRange: [at(layout.goal) - 14, at(mark.position) - 14],
                  }),
                },
              ]}
            >
              <Text style={styles.markLabel}>{(name.trim()[0] ?? '?').toLocaleUpperCase()}</Text>
            </Animated.View>
          )
        })}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, gap: space[3] },
  scroll: { gap: space[3], paddingBottom: space[4] },
  revealQuestion: {
    color: colors.textMuted,
    fontSize: text.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
  truth: { alignItems: 'center' },
  truthNumber: { fontSize: 56, fontWeight: '900' },
  muted: { color: colors.textMuted, fontSize: text.sm },
  banner: { fontSize: text.md, fontWeight: '800', textAlign: 'center' },
  sectionTitle: { color: colors.text, fontSize: text.md, fontWeight: '800', marginTop: space[2] },
  verdict: { fontSize: text.md, fontWeight: '800', textAlign: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    padding: space[3],
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  faded: { opacity: 0.55 },
  rowInfo: { flex: 1 },
  rowName: { color: colors.text, fontSize: text.md, fontWeight: '700' },
  rowAnswer: { color: colors.text, fontSize: text.md, fontWeight: '800' },
  points: {
    minWidth: 32,
    color: colors.textMuted,
    fontSize: text.lg,
    fontWeight: '900',
    textAlign: 'right',
  },
  footer: { gap: space[2] },
  ruler: { marginHorizontal: space[4] },
  axis: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.border,
  },
  goal: { position: 'absolute', width: 4, height: 36, borderRadius: 2 },
  mark: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markLabel: { color: '#ffffff', fontSize: text.sm, fontWeight: '900' },
})
