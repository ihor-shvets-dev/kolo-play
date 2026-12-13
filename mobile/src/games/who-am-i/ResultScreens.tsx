import { useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import {
  countGuessed,
  currentGuesser,
  currentLap,
  finishedLap,
  formatTime,
  isOver,
  lapWinner,
  scoreboard,
  type Answer,
  type Match,
} from '@shared/games/who-am-i/whoAmI'
import { Button } from '@/components/Button/Button'
import { GameResults } from '@/components/GameResults/GameResults'
import { GameTopBar } from '@/components/GameTopBar/GameTopBar'
import { Screen } from '@/components/Screen/Screen'
import { ScoreBoard } from '@/components/ScoreBoard/ScoreBoard'
import { ScreenLayout } from '@/components/ScreenLayout/ScreenLayout'
import { useGameTheme } from '@/theme/themeContext'
import { colors, radius, space, tapTarget, text } from '@/theme/tokens'
import { useModeButton } from './useModeButton'
import type { WhoAmI } from './useWhoAmI'

/** Between turns: the scores, whose turn it is, and the button that starts it. */
export function TurnScreen({ game, match }: { game: WhoAmI; match: Match }) {
  const { t } = useTranslation()
  const colours = useModeButton(match.mode)
  const name = currentGuesser(match)

  return (
    <Screen>
      <GameTopBar
        title={t('ui.round', { round: currentLap(match) })}
        subtitle={t('ui.playTo', { target: match.target })}
        endLabel={t('whoAmI.turn.end')}
        onEnd={game.endGame}
      />
      <ScoreBoard label={t('ui.scores')} players={scoreboard(match)} target={match.target} />
      <View style={styles.center}>
        <Text accessibilityRole="header" style={styles.guesser}>
          {t('whoAmI.turn.guesser', { name })}
        </Text>
        <Text style={styles.lead}>{t('whoAmI.turn.hint', { name })}</Text>
      </View>
      <Button label={t('whoAmI.turn.start')} {...colours} onPress={game.beginTurn} />
    </Screen>
  )
}

/** The player who just guessed: the turn before the current one. */
function lastGuesser(match: Match): string {
  const count = match.players.length
  return match.players[(match.turns.length - 1 + count) % count] ?? ''
}

function NextButton({ game, match }: { game: WhoAmI; match: Match }) {
  const { t } = useTranslation()
  const colours = useModeButton(match.mode)
  return (
    <Button
      label={isOver(match) ? t('whoAmI.result.winner') : t('whoAmI.result.next')}
      {...colours}
      onPress={game.next}
    />
  )
}

export function FastResultScreen({
  game,
  match,
  answers,
}: {
  game: WhoAmI
  match: Match
  answers: Answer[]
}) {
  const { t } = useTranslation()
  const theme = useGameTheme()
  return (
    <ScreenLayout footer={<NextButton game={game} match={match} />}>
      <View style={styles.center}>
        <Text accessibilityRole="header" style={[styles.big, { color: theme.accent }]}>
          {countGuessed(answers)}
        </Text>
        <Text style={styles.lead}>{t('whoAmI.result.fastSub', { name: lastGuesser(match) })}</Text>
      </View>
      {answers.length > 0 && (
        <>
          <Text style={styles.muted}>{t('whoAmI.result.fixHint')}</Text>
          {answers.map((answer, index) => (
            <Pressable
              key={index}
              accessibilityRole="button"
              accessibilityState={{ selected: answer.guessed }}
              onPress={() => game.fixAnswer(index)}
              style={styles.answer}
            >
              <Text style={[styles.answerWord, !answer.guessed && styles.missed]}>
                {answer.word}
              </Text>
              <Text
                style={[styles.mark, { color: answer.guessed ? colors.success : colors.danger }]}
              >
                {answer.guessed ? '✓' : '✕'}
              </Text>
            </Pressable>
          ))}
        </>
      )}
    </ScreenLayout>
  )
}

export function YesNoResultScreen(props: {
  game: WhoAmI
  match: Match
  word: string
  guessed: boolean
  ms: number
}) {
  const { game, match, word, guessed, ms } = props
  const { t } = useTranslation()
  const theme = useGameTheme()
  const name = lastGuesser(match)
  const lap = finishedLap(match)
  const winner = lap && lapWinner(lap)

  return (
    <ScreenLayout footer={<NextButton game={game} match={match} />}>
      <View style={styles.center}>
        <Text accessibilityRole="header" style={[styles.big, { color: theme.accent2 }]}>
          {guessed ? formatTime(ms) : '—'}
        </Text>
        <Text style={styles.lead}>
          {guessed
            ? t('whoAmI.result.yesNoSub', { name, time: formatTime(ms) })
            : t('whoAmI.result.missed', { name })}
        </Text>
      </View>
      <View style={styles.reveal}>
        <Text style={styles.muted}>{t('whoAmI.result.wordWas')}</Text>
        <Text style={styles.revealWord}>{word}</Text>
      </View>
      {lap && (
        <Text accessibilityLiveRegion="polite" style={[styles.lapPoint, { color: theme.accent2 }]}>
          {winner === null
            ? t('whoAmI.result.lapNoPoint')
            : t('whoAmI.result.lapPoint', { name: match.players[winner] })}
        </Text>
      )}
    </ScreenLayout>
  )
}

/** The end of the game: whoever reached the target (or the most points if it ended early). */
export function WinnerScreen({ game, match }: { game: WhoAmI; match: Match }) {
  const { t } = useTranslation()
  const laps = currentLap(match) - (finishedLap(match) ? 1 : 0)
  const rounds = t('results.rounds', { count: laps })
  return (
    <ScreenLayout
      footer={
        <>
          <Button label={t('whoAmI.results.playAgain')} onPress={game.playAgain} />
          <Button label={t('whoAmI.results.back')} variant="ghost" onPress={game.closeGame} />
        </>
      }
    >
      <GameResults
        players={scoreboard(match)}
        note={isOver(match) ? rounds : `${rounds} · ${t('results.endedEarly')}`}
      />
    </ScreenLayout>
  )
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space[3] },
  guesser: { color: colors.text, fontSize: text.xxl, fontWeight: '900', textAlign: 'center' },
  lead: { color: colors.textMuted, fontSize: text.md, lineHeight: 22, textAlign: 'center' },
  muted: { color: colors.textMuted, fontSize: text.sm, textAlign: 'center' },
  big: { fontSize: 88, fontWeight: '900' },
  answer: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: tapTarget,
    paddingHorizontal: space[4],
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  answerWord: { flex: 1, color: colors.text, fontSize: text.md, fontWeight: '700' },
  missed: { color: colors.textMuted, textDecorationLine: 'line-through' },
  mark: { fontSize: text.lg, fontWeight: '900' },
  reveal: {
    alignItems: 'center',
    gap: space[1],
    padding: space[4],
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  revealWord: { color: colors.text, fontSize: text.xl, fontWeight: '900', textAlign: 'center' },
  lapPoint: { fontSize: text.md, fontWeight: '800', textAlign: 'center' },
})
