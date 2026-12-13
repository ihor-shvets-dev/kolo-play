import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import {
  formatInput,
  formatNumber,
  parseInput,
  pressKey,
  type PadKey,
} from '@shared/games/whos-closer/numberInput'
import { currentPlayer, type Game } from '@shared/games/whos-closer/whosCloser'
import { PlayerAvatar } from '@/components/PlayerAvatar/PlayerAvatar'
import { useGameTheme } from '@/theme/themeContext'
import { colors, radius, space, tapTarget, text } from '@/theme/tokens'
import { NumberPad } from './NumberPad'
import { useShownQuestion } from './useShownQuestion'
import type { WhosCloser } from './useWhosCloser'

/** One player's turn: the question, the typed number and the keypad. */
export function AnswerScreen({ game, actions }: { game: Game; actions: WhosCloser }) {
  const { t } = useTranslation()
  const theme = useGameTheme()
  const question = useShownQuestion(game.question)
  const [input, setInput] = useState('')
  const player = currentPlayer(game) ?? 0
  const name = game.players[player]?.name ?? ''
  const isTeams = game.mode === 'moreLess'
  const value = parseInput(input)
  const judgingTeam = game.players[game.order[1] ?? 1]?.name ?? ''

  const submit = (answer: number | null) => {
    setInput('')
    actions.submitAnswer(answer)
  }

  return (
    <View style={styles.answer}>
      <View style={styles.who}>
        <PlayerAvatar name={name} index={player} />
        <Text style={styles.whoName}>
          <Text style={styles.muted}>
            {isTeams ? t('whosCloser.answer.enteringNumber') : t('whosCloser.answer.answering')}
          </Text>{' '}
          {name}
        </Text>
      </View>
      <View style={styles.questionHead}>
        <Text style={styles.pill}>{question.category}</Text>
        {game.turn === 0 && game.question?.kind === 'bank' && (
          <Pressable accessibilityRole="button" onPress={actions.swapQuestion} style={styles.chip}>
            <Text style={styles.chipLabel}>↻ {t('whosCloser.answer.swap')}</Text>
          </Pressable>
        )}
      </View>
      <Text accessibilityRole="header" style={[styles.question, question.oral && styles.muted]}>
        {question.text}
      </Text>
      {isTeams && (
        <Text style={styles.hint}>
          {t('whosCloser.answer.moreLessHint', { team: judgingTeam })}
        </Text>
      )}
      <View style={styles.spacer} />
      <View
        style={[styles.display, { borderColor: theme.accent }]}
        accessibilityLiveRegion="polite"
      >
        <Text
          style={[styles.displayText, !input && styles.displayEmpty]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {input
            ? formatInput(input, question.locale)
            : question.unit
              ? t('whosCloser.answer.promptWithUnit', { unit: question.unit })
              : t('whosCloser.answer.prompt')}
          {input && question.unit ? <Text style={styles.unit}> {question.unit}</Text> : null}
        </Text>
      </View>
      <NumberPad
        onKey={(key: PadKey) => setInput((current) => pressKey(current, key))}
        onConfirm={() => value !== null && submit(value)}
        confirmLabel={t('whosCloser.answer.confirm')}
        canConfirm={value !== null}
        onPass={isTeams ? undefined : () => submit(null)}
      />
    </View>
  )
}

/** Own-questions mode: someone writes the question and its hidden answer. */
export function AuthorScreen({ game, actions }: { game: Game; actions: WhosCloser }) {
  const { t, i18n } = useTranslation()
  const theme = useGameTheme()
  const [question, setQuestion] = useState('')
  const [input, setInput] = useState('')
  const [visible, setVisible] = useState(false)
  const value = parseInput(input)
  const masked = '✱'.repeat(Math.max(1, input.replace(/\D/g, '').length))

  return (
    <View style={styles.answer}>
      <View style={styles.who}>
        <View style={[styles.ownAvatar, { backgroundColor: theme.accent2 }]}>
          <Text style={[styles.ownIcon, { color: theme.onAccent2 }]}>✎</Text>
        </View>
        <Text style={styles.whoName}>
          <Text style={styles.muted}>{t('whosCloser.author.title')}</Text>{' '}
          {t('whosCloser.author.round', { round: game.round })}
        </Text>
      </View>
      <Text style={styles.fieldLabel}>
        {t('whosCloser.author.textLabel')}{' '}
        <Text style={styles.muted}>{t('whosCloser.author.optional')}</Text>
      </Text>
      <TextInput
        accessibilityLabel={t('whosCloser.author.textLabel')}
        style={styles.textarea}
        multiline
        maxLength={220}
        placeholder={t('whosCloser.author.textPlaceholder')}
        placeholderTextColor={colors.textMuted}
        value={question}
        onChangeText={setQuestion}
      />
      <View style={styles.questionHead}>
        <Text style={styles.fieldLabel}>{t('whosCloser.author.answerLabel')}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: visible }}
          onPress={() => setVisible(!visible)}
          style={styles.chip}
        >
          <Text style={styles.chipLabel}>
            {visible ? t('whosCloser.author.hide') : t('whosCloser.author.show')}
          </Text>
        </Pressable>
      </View>
      <View style={[styles.display, { borderColor: theme.accent }]}>
        <Text style={[styles.displayText, !input && styles.displayEmpty]} numberOfLines={1}>
          {!input
            ? t('whosCloser.author.enterNumber')
            : visible
              ? formatInput(input, i18n.language)
              : masked}
        </Text>
      </View>
      <Text style={styles.hint}>{t('whosCloser.author.hiddenHint')}</Text>
      <NumberPad
        onKey={(key) => setInput((current) => pressKey(current, key))}
        onConfirm={() => value !== null && actions.setOwnQuestion(question, value)}
        confirmLabel={t('whosCloser.author.done')}
        canConfirm={value !== null}
      />
    </View>
  )
}

/** More/less mode: the judging team decides whether the real answer is more or less. */
export function JudgeScreen({ game, actions }: { game: Game; actions: WhosCloser }) {
  const { t } = useTranslation()
  const theme = useGameTheme()
  const question = useShownQuestion(game.question)
  const [numberTeam = 0, judgingTeam = 1] = game.order
  const claim = game.answers[numberTeam] ?? 0
  const judgeName = game.players[judgingTeam]?.name ?? ''

  return (
    <View style={styles.answer}>
      <View style={styles.who}>
        <PlayerAvatar name={judgeName} index={judgingTeam} />
        <Text style={styles.whoName}>
          <Text style={styles.muted}>{t('whosCloser.judge.judging')}</Text> {judgeName}
        </Text>
      </View>
      <View style={styles.questionHead}>
        <Text style={styles.pill}>{question.category}</Text>
      </View>
      <Text accessibilityRole="header" style={styles.question}>
        {question.text}
      </Text>
      <View style={styles.spacer} />
      <View style={[styles.claim, { borderColor: theme.accent }]}>
        <Text style={styles.muted}>
          {t('whosCloser.judge.claim', { team: game.players[numberTeam]?.name })}
        </Text>
        <Text style={styles.claimNumber}>
          {formatNumber(claim, question.locale)}
          {question.unit ? <Text style={styles.unit}> {question.unit}</Text> : null}
        </Text>
      </View>
      <Text style={styles.ask}>{t('whosCloser.judge.ask')}</Text>
      <View style={styles.choices}>
        <Pressable
          accessibilityRole="button"
          onPress={() => actions.judge('more')}
          style={[styles.choice, { backgroundColor: colors.successFill }]}
        >
          <Text style={styles.choiceLabel}>↑ {t('whosCloser.judge.more')}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => actions.judge('less')}
          style={[styles.choice, { backgroundColor: colors.dangerFill }]}
        >
          <Text style={styles.choiceLabel}>↓ {t('whosCloser.judge.less')}</Text>
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  answer: { flex: 1, gap: space[3] },
  who: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  whoName: { flex: 1, color: colors.text, fontSize: text.lg, fontWeight: '800' },
  muted: { color: colors.textMuted, fontWeight: '500' },
  ownAvatar: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ownIcon: { fontSize: text.lg, fontWeight: '900' },
  questionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[2],
  },
  pill: {
    color: colors.textMuted,
    fontSize: text.sm,
    fontWeight: '700',
    paddingHorizontal: space[3],
    paddingVertical: space[1],
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  chip: {
    minHeight: tapTarget - 8,
    paddingHorizontal: space[3],
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
  },
  chipLabel: { color: colors.text, fontSize: text.sm, fontWeight: '700' },
  question: { color: colors.text, fontSize: 22, fontWeight: '800', lineHeight: 28 },
  hint: { color: colors.textMuted, fontSize: text.sm },
  spacer: { flex: 1 },
  display: {
    minHeight: 72,
    paddingHorizontal: space[4],
    borderWidth: 3,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  displayText: { color: colors.text, fontSize: 36, fontWeight: '900', textAlign: 'right' },
  displayEmpty: { color: colors.textMuted, fontSize: text.md, fontWeight: '600' },
  unit: { color: colors.textMuted, fontSize: text.lg, fontWeight: '700' },
  fieldLabel: { color: colors.text, fontSize: text.md, fontWeight: '700' },
  textarea: {
    minHeight: 88,
    padding: space[3],
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: text.md,
    textAlignVertical: 'top',
  },
  claim: {
    padding: space[4],
    borderWidth: 3,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    gap: space[1],
  },
  claimNumber: { color: colors.text, fontSize: 40, fontWeight: '900' },
  ask: { color: colors.text, fontSize: text.lg, fontWeight: '800', textAlign: 'center' },
  choices: { flexDirection: 'row', gap: space[3] },
  choice: {
    flex: 1,
    height: 84,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceLabel: { color: colors.onFeedback, fontSize: text.xl, fontWeight: '800' },
})
