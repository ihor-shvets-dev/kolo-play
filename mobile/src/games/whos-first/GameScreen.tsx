import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native'
import { CATEGORIES } from '@shared/games/whos-first/categories/bank'
import type { Game } from '@shared/games/whos-first/whosFirst'
import { Button } from '@/components/Button/Button'
import { useCardFlip } from '@/components/FlipCard/useCardFlip'
import { ConfirmSheet } from '@/components/ConfirmSheet/ConfirmSheet'
import { GameTopBar } from '@/components/GameTopBar/GameTopBar'
import { PickPlayerSheet } from '@/components/PickPlayerSheet/PickPlayerSheet'
import { Screen } from '@/components/Screen/Screen'
import { ScoreBoard } from '@/components/ScoreBoard/ScoreBoard'
import { useGameTheme } from '@/theme/themeContext'
import { colors, radius, space, tapTarget, text } from '@/theme/tokens'
import type { WhosFirst } from './useWhosFirst'

/**
 * The table: scores on top, then the letter card and the category card. Once
 * both are open, someone taps "Who was first?" and gives the point.
 */
export function GameScreen({ game, whosFirst }: { game: Game; whosFirst: WhosFirst }) {
  const { t } = useTranslation()
  const theme = useGameTheme()
  const [picking, setPicking] = useState(false)
  const [confirmingEnd, setConfirmingEnd] = useState(false)
  const category = CATEGORIES.find((entry) => entry.id === game.category)
  const categoryName = whosFirst.categoryNames[game.category]

  return (
    <Screen>
      <GameTopBar
        title={t('ui.round', { round: game.round })}
        subtitle={t('ui.playTo', { target: game.target })}
        endLabel={t('whosFirst.game.end')}
        onEnd={() => setConfirmingEnd(true)}
      />
      <ScoreBoard label={t('ui.scores')} players={game.players} target={game.target} />

      <View style={styles.cards}>
        <Card
          color={theme.accent}
          onColor={theme.onAccent}
          open={game.phase >= 1}
          label={t('whosFirst.game.letter')}
          closedLabel={t('whosFirst.game.closedLetter')}
          hint={t('whosFirst.game.tapToOpen')}
          swapLabel={t('whosFirst.game.swapLetter')}
          onOpen={whosFirst.reveal}
          onSwap={whosFirst.swapLetter}
        >
          <Text style={[styles.bigLetter, { color: theme.onAccent }]}>{game.letter}</Text>
        </Card>
        <Card
          color={theme.accent2}
          onColor={theme.onAccent2}
          open={game.phase === 2}
          locked={game.phase === 0}
          label={t('whosFirst.game.category')}
          closedLabel={t('whosFirst.game.closedCategory')}
          hint={
            game.phase === 0 ? t('whosFirst.game.openLetterFirst') : t('whosFirst.game.tapToOpen')
          }
          swapLabel={t('whosFirst.game.swapCategory')}
          onOpen={whosFirst.reveal}
          onSwap={whosFirst.swapCategory}
        >
          <Text style={styles.categoryEmoji} aria-hidden>
            {category?.emoji}
          </Text>
          <Text
            style={[styles.categoryText, { color: theme.onAccent2 }]}
            adjustsFontSizeToFit
            numberOfLines={3}
          >
            {categoryName}
          </Text>
        </Card>
      </View>

      <View style={styles.actions}>
        {game.phase === 0 && (
          <Button label={t('whosFirst.game.openLetter')} onPress={whosFirst.reveal} />
        )}
        {game.phase === 1 && (
          <Button
            label={t('whosFirst.game.openCategory')}
            accent={theme.accent2}
            onAccent={theme.onAccent2}
            onPress={whosFirst.reveal}
          />
        )}
        {game.phase === 2 && (
          <>
            <Button
              label={t('whosFirst.game.whoWasFirst')}
              accent={colors.success}
              onAccent={colors.onFeedback}
              onPress={() => setPicking(true)}
            />
            <Button label={t('whosFirst.game.skip')} variant="secondary" onPress={whosFirst.skip} />
          </>
        )}
      </View>

      {picking && (
        <PickPlayerSheet
          title={t('whosFirst.award.title')}
          text={t('whosFirst.award.prompt', { letter: game.letter, category: categoryName })}
          players={game.players}
          onPick={(player) => {
            setPicking(false)
            whosFirst.award(player)
          }}
          onCancel={() => setPicking(false)}
        />
      )}
      {confirmingEnd && (
        <ConfirmSheet
          title={t('whosFirst.confirmEnd.title')}
          text={t('whosFirst.confirmEnd.text')}
          confirmLabel={t('whosFirst.confirmEnd.confirm')}
          cancelLabel={t('whosFirst.confirmEnd.cancel')}
          onConfirm={() => {
            setConfirmingEnd(false)
            whosFirst.endEarly()
          }}
          onCancel={() => setConfirmingEnd(false)}
        />
      )}
    </Screen>
  )
}

interface CardProps {
  color: string
  onColor: string
  open: boolean
  locked?: boolean
  label: string
  /** Read out for the face-down card. */
  closedLabel: string
  hint: string
  swapLabel: string
  onOpen: () => void
  onSwap: () => void
  children: ReactNode
}

/** A card that is a button face down; face up it shows its content and a swap button. */
function Card(props: CardProps) {
  const { face: open, style: flip } = useCardFlip(props.open)
  return (
    <Animated.View style={[styles.cardSlot, flip]}>
      {open ? <CardFront {...props} /> : <CardBack {...props} />}
    </Animated.View>
  )
}

function CardBack(props: CardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${props.closedLabel}. ${props.hint}`}
      accessibilityState={{ disabled: Boolean(props.locked) }}
      disabled={props.locked}
      onPress={props.onOpen}
      style={[
        styles.card,
        styles.back,
        { borderColor: props.color },
        props.locked && styles.locked,
      ]}
    >
      <Text style={[styles.questionMark, { color: props.color }]} aria-hidden>
        ?
      </Text>
      <Text style={styles.faceLabel}>{props.label}</Text>
      <Text style={styles.faceHint}>{props.hint}</Text>
    </Pressable>
  )
}

function CardFront(props: CardProps) {
  const { t } = useTranslation()
  return (
    <View style={[styles.card, { backgroundColor: props.color }]}>
      <View style={styles.frontTop}>
        <Text style={[styles.frontLabel, { color: props.onColor }]}>{props.label}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={props.swapLabel}
          onPress={props.onSwap}
          style={styles.swap}
        >
          <Text style={[styles.swapLabel, { color: props.onColor }]}>
            ↻ {t('whosFirst.game.swap')}
          </Text>
        </Pressable>
      </View>
      <View style={styles.content}>{props.children}</View>
    </View>
  )
}

const styles = StyleSheet.create({
  cards: { flex: 1, gap: space[3] },
  cardSlot: { flex: 1 },
  card: { flex: 1, borderRadius: radius.lg, padding: space[4], overflow: 'hidden' },
  back: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[1],
    borderWidth: 2,
    backgroundColor: colors.surface,
  },
  locked: { opacity: 0.45 },
  questionMark: { fontSize: 56, fontWeight: '900' },
  faceLabel: { color: colors.text, fontSize: text.lg, fontWeight: '800' },
  faceHint: { color: colors.textMuted, fontSize: text.sm },
  frontTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  frontLabel: { fontSize: text.sm, fontWeight: '800', textTransform: 'uppercase', opacity: 0.8 },
  swap: {
    minHeight: tapTarget - 8,
    paddingHorizontal: space[3],
    borderRadius: radius.full,
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.12)',
  },
  swapLabel: { fontSize: text.sm, fontWeight: '800' },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space[1] },
  bigLetter: { fontSize: 96, fontWeight: '900' },
  categoryEmoji: { fontSize: 40 },
  categoryText: { fontSize: text.xl, fontWeight: '900', textAlign: 'center' },
  actions: { gap: space[2] },
})
