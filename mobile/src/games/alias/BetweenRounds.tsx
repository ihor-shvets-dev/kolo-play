import { useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { leaders, roundPoints, type Game, type Round } from '@shared/games/alias/alias'
import { Button } from '@/components/Button/Button'
import { ScreenLayout } from '@/components/ScreenLayout/ScreenLayout'
import { colors, playerColor, radius, space, tapTarget, text } from '@/theme/tokens'
import { formatScore } from './formatScore'
import { Scoreboard } from './Scoreboard'
import type { Alias } from './useAlias'

/** Between rounds: whose turn it is, the score so far, and a button to start. */
export function ReadyScreen({ game, alias }: { game: Game; alias: Alias }) {
  const { t } = useTranslation()
  const team = game.teams[game.turn]
  const { settings } = game

  return (
    <ScreenLayout
      footer={
        <>
          <Button label={t('alias.ready.start')} onPress={alias.startRound} />
          <Button label={t('alias.ready.end')} variant="secondary" onPress={alias.endGame} />
        </>
      }
    >
      <Text style={styles.muted}>{t('alias.ready.round', { round: game.round })}</Text>
      <View style={styles.center}>
        <Text style={styles.label}>{t(alias.config.text.turn)}</Text>
        <Text
          accessibilityRole="header"
          style={[styles.teamName, { color: playerColor(team?.color ?? 0) }]}
        >
          {team?.name}
        </Text>
        <Text style={styles.muted}>
          {t('alias.ready.summary', {
            seconds: settings.duration,
            difficulty: t(
              `${alias.config.text.difficulties}.${settings.difficulty}.name`,
            ).toLocaleLowerCase(),
            target: settings.target,
          })}
        </Text>
        {game.tiedAt !== null && (
          <Text style={styles.note}>{t('alias.ready.tie', { points: game.tiedAt })}</Text>
        )}
      </View>
      <Scoreboard game={game} highlight={game.turn} tag={t(alias.config.text.turnTag)} />
    </ScreenLayout>
  )
}

/** After the clock: fix any mis-swiped words and say who got the shared last word. */
export function ReviewScreen({ game, round, alias }: { game: Game; round: Round; alias: Alias }) {
  const { t } = useTranslation()
  const team = game.teams[game.turn]
  const points = roundPoints(round, game.settings.penalty)

  return (
    <ScreenLayout footer={<Button label={t('alias.review.apply')} onPress={alias.applyRound} />}>
      <View style={styles.center}>
        <Text accessibilityRole="header" style={styles.title}>
          {t('alias.review.title')}
        </Text>
        <Text style={styles.label}>{t('alias.review.team', { team: team?.name })}</Text>
        <Text
          style={[
            styles.points,
            points > 0 && { color: colors.success },
            points < 0 && { color: colors.danger },
          ]}
        >
          {formatScore(points, true)}
        </Text>
        <Text style={styles.muted}>{t('alias.review.hint')}</Text>
      </View>

      {round.words.length === 0 ? (
        <Text style={styles.muted}>{t('alias.review.noWords')}</Text>
      ) : (
        <View style={styles.list}>
          {round.words.map((entry, index) => (
            <Pressable
              key={`${index}-${entry.word}`}
              accessibilityRole="button"
              accessibilityState={{ selected: entry.guessed }}
              accessibilityLabel={t(
                entry.guessed ? 'alias.review.wordGuessed' : 'alias.review.wordSkipped',
                { word: entry.word },
              )}
              onPress={() => alias.toggleWord(index)}
              style={[styles.reviewRow, !entry.guessed && styles.reviewNo]}
            >
              <Text style={styles.reviewWord}>{entry.word}</Text>
              <Text
                style={[styles.mark, { color: entry.guessed ? colors.success : colors.danger }]}
              >
                {entry.guessed ? '✓' : '✕'}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      {round.shared && (
        <View style={styles.lastWord}>
          <Text style={styles.label}>{t('alias.review.lastWordTitle')}</Text>
          <Text style={styles.lastWordText}>{round.shared.word}</Text>
          <View style={styles.chips}>
            {game.teams.map((option, index) => {
              const selected = round.shared?.team === index
              return (
                <Pressable
                  key={index}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => alias.setSharedTeam(index)}
                  style={[styles.chip, selected && { borderColor: playerColor(option.color) }]}
                >
                  <View style={[styles.dot, { backgroundColor: playerColor(option.color) }]} />
                  <Text style={styles.chipLabel}>{option.name}</Text>
                </Pressable>
              )
            })}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: round.shared.team === null }}
              onPress={() => alias.setSharedTeam(null)}
              style={[styles.chip, round.shared.team === null && { borderColor: colors.text }]}
            >
              <Text style={styles.chipLabel}>{t('alias.review.nobody')}</Text>
            </Pressable>
          </View>
        </View>
      )}
    </ScreenLayout>
  )
}

/** The winner (or a draw), the final table, and a rematch. */
export function EndScreen({ game, alias }: { game: Game; alias: Alias }) {
  const { t } = useTranslation()
  const winners = leaders(game)
  const nobodyScored = game.teams.every((team) => team.score <= 0)
  const isDraw = !nobodyScored && winners.length > 1
  const first = game.teams[winners[0] ?? 0]
  const topScore = first?.score ?? 0

  let label: string = t('alias.end.winner')
  let title: string = first?.name ?? ''
  let summary: string = t('alias.end.summary', { points: topScore, rounds: game.round })
  let emoji = '🏆'
  if (nobodyScored) {
    label = t('alias.end.over')
    title = t('alias.end.noWinner')
    summary = t('alias.end.noPoints')
    emoji = '🤷'
  } else if (isDraw) {
    label = t('alias.end.draw')
    title = winners.map((index) => game.teams[index]?.name).join(t('alias.end.and'))
    summary = t('alias.end.drawSummary', { points: topScore })
    emoji = '🤝'
  }
  const color = nobodyScored || isDraw ? colors.text : playerColor(first?.color ?? 0)

  return (
    <ScreenLayout
      footer={
        <>
          <Button label={t('alias.end.playAgain')} onPress={alias.playAgain} />
          <Button
            label={t('alias.end.changeSettings')}
            variant="secondary"
            onPress={alias.backToSetup}
          />
        </>
      }
    >
      <View style={styles.center}>
        <Text style={styles.trophy} aria-hidden>
          {emoji}
        </Text>
        <Text style={styles.label}>{label}</Text>
        <Text accessibilityRole="header" style={[styles.teamName, { color }]}>
          {title}
        </Text>
        <Text style={styles.muted}>{summary}</Text>
      </View>
      <Scoreboard
        game={game}
        sorted
        highlight={isDraw || nobodyScored ? null : (winners[0] ?? null)}
        tag={t('alias.end.winnerTag')}
      />
    </ScreenLayout>
  )
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: space[2] },
  muted: { color: colors.textMuted, fontSize: text.sm, textAlign: 'center', lineHeight: 20 },
  note: { color: colors.text, fontSize: text.sm, fontWeight: '700', textAlign: 'center' },
  label: {
    color: colors.textMuted,
    fontSize: text.sm,
    fontWeight: '800',
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  title: { color: colors.text, fontSize: text.xl, fontWeight: '900' },
  teamName: { fontSize: 40, fontWeight: '900', textAlign: 'center' },
  trophy: { fontSize: 64 },
  points: { color: colors.text, fontSize: 48, fontWeight: '900' },
  list: { gap: space[2] },
  reviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: tapTarget,
    paddingHorizontal: space[4],
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  reviewNo: { opacity: 0.6 },
  reviewWord: { flex: 1, color: colors.text, fontSize: text.md, fontWeight: '700' },
  mark: { fontSize: text.lg, fontWeight: '900' },
  lastWord: {
    gap: space[2],
    padding: space[4],
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  lastWordText: { color: colors.text, fontSize: text.xl, fontWeight: '900', textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2], justifyContent: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    minHeight: tapTarget,
    paddingHorizontal: space[4],
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.border,
  },
  chipLabel: { color: colors.text, fontSize: text.sm, fontWeight: '700' },
  dot: { width: 10, height: 10, borderRadius: radius.full },
})
