import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native'
import { LEVELS, MIN_PLAYERS } from '@shared/games/crocodile/crocodile'
import { MAX_PLAYERS, type PlayersError } from '@shared/players/players'
import { Button } from '@/components/Button/Button'
import { useCardFlip } from '@/components/FlipCard/useCardFlip'
import { GameResults } from '@/components/GameResults/GameResults'
import { FormError } from '@/components/FormError/FormError'
import { GameIntro } from '@/components/GameIntro/GameIntro'
import { HowToPlay } from '@/components/HowToPlay/HowToPlay'
import { PickPlayerSheet } from '@/components/PickPlayerSheet/PickPlayerSheet'
import { PlayerList } from '@/components/PlayerList/PlayerList'
import { Screen } from '@/components/Screen/Screen'
import { ScreenLayout } from '@/components/ScreenLayout/ScreenLayout'
import { StepHeader } from '@/components/StepHeader/StepHeader'
import { useCrocodile, type Crocodile } from './useCrocodile'
import { gameTheme } from '@/theme/gameThemes'
import { colors, radius, space, tapTarget, text } from '@/theme/tokens'

const theme = gameTheme('crocodile')
const RULES = ['act', 'guess', 'skip'] as const

/** Long words get a smaller font so they always fit on the card. */
function wordSize(word: string): number {
  if (word.length <= 6) return 56
  if (word.length <= 10) return 44
  if (word.length <= 18) return 34
  return 26
}

type SetupStep = 'intro' | 'players'

export function CrocodileScreen() {
  const game = useCrocodile()
  const [step, setStep] = useState<SetupStep>('intro')
  if (game.state.phase === 'setup') return <SetupScreen game={game} step={step} onStep={setStep} />
  if (game.state.phase === 'over') {
    const changePlayers = () => {
      setStep('players')
      game.changePlayers()
    }
    return <ResultsScreen game={game} onChangePlayers={changePlayers} />
  }
  return <PlayScreen game={game} />
}

interface SetupScreenProps {
  game: Crocodile
  step: SetupStep
  onStep: (step: SetupStep) => void
}

/** The opening screen with the rules, then a separate step for the players. */
function SetupScreen({ game, step, onStep }: SetupScreenProps) {
  const { t } = useTranslation()
  const [error, setError] = useState<PlayersError | null>(null)

  if (step === 'intro') {
    return (
      <ScreenLayout footer={<Button label={t('ui.newGame')} onPress={() => onStep('players')} />}>
        <GameIntro art="🐊" title={t('games.crocodile.name')} />
        <HowToPlay defaultOpen steps={RULES.map((rule) => t(`crocodile.rules.${rule}`))} />
      </ScreenLayout>
    )
  }

  return (
    <ScreenLayout
      header={
        <StepHeader
          title={t('ui.players')}
          step={{ current: 1, total: 1 }}
          onBack={() => onStep('intro')}
        />
      }
      footer={
        <>
          {error && <FormError>{t(`players.errors.${error}`, { max: MAX_PLAYERS })}</FormError>}
          <Button label={t('crocodile.setup.start')} onPress={() => setError(game.start())} />
        </>
      }
    >
      <PlayerList minPlayers={MIN_PLAYERS} maxPlayers={MAX_PLAYERS} onEdit={() => setError(null)} />
    </ScreenLayout>
  )
}

function ResultsScreen({
  game,
  onChangePlayers,
}: {
  game: Crocodile
  onChangePlayers: () => void
}) {
  const { t } = useTranslation()
  return (
    <ScreenLayout
      footer={
        <>
          <Button label={t('crocodile.end.playAgain')} onPress={game.playAgain} />
          <Button
            label={t('crocodile.end.changePlayers')}
            variant="secondary"
            onPress={onChangePlayers}
          />
        </>
      }
    >
      <GameResults players={game.state.players} />
    </ScreenLayout>
  )
}

function PlayScreen({ game }: { game: Crocodile }) {
  const { t } = useTranslation()
  const [picking, setPicking] = useState(false)
  const { level, current, players, actor } = game.state
  const isOpen = current !== null
  // The card turns over like on the web; `shown` is the word on its face right now.
  const { face: shown, style: flip } = useCardFlip(current)

  return (
    <Screen>
      <View style={styles.levels} accessibilityLabel={t('crocodile.levels.label')}>
        {LEVELS.map((option) => {
          const selected = option === level
          return (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => game.chooseLevel(option)}
              style={[styles.level, selected && { backgroundColor: theme.accent }]}
            >
              <Text style={[styles.levelLabel, selected && { color: theme.onAccent }]}>
                {t(`crocodile.levels.${option}`)}
              </Text>
            </Pressable>
          )
        })}
      </View>

      <Text style={styles.actor}>{t('crocodile.actor', { name: players[actor]?.name ?? '' })}</Text>

      <Animated.View style={[styles.cardSlot, flip]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            shown !== null
              ? t('crocodile.card.wordLabel', { word: shown })
              : t('crocodile.card.closedLabel')
          }
          accessibilityLiveRegion="polite"
          onPress={game.reveal}
          style={[styles.card, { backgroundColor: shown !== null ? theme.cardDeep : theme.card }]}
        >
          {shown !== null ? (
            <>
              <Text style={styles.levelName}>{t(`crocodile.levelName.${level}`)}</Text>
              <Text
                style={[styles.word, { fontSize: wordSize(shown) }]}
                adjustsFontSizeToFit
                numberOfLines={3}
              >
                {shown}
              </Text>
            </>
          ) : (
            <>
              <Text style={styles.croc}>🐊</Text>
              <Text style={styles.hint}>{t('crocodile.card.hint')}</Text>
              <Text style={styles.note}>{t('crocodile.card.note')}</Text>
            </>
          )}
        </Pressable>
      </Animated.View>

      <View style={styles.actions}>
        {isOpen && (
          <>
            <Button label={t('crocodile.guessed')} onPress={() => setPicking(true)} />
            <Button label={t('crocodile.skip')} variant="secondary" onPress={game.skip} />
          </>
        )}
      </View>

      <View style={styles.footer}>
        <View style={styles.scores} accessibilityLabel={t('ui.scores')}>
          {players.map((player, index) => (
            <Text key={index} style={styles.score}>
              {player.name} <Text style={styles.points}>{player.score}</Text>
            </Text>
          ))}
        </View>
        <Button label={t('crocodile.end.button')} variant="ghost" onPress={game.endGame} />
      </View>

      {picking && (
        <PickPlayerSheet
          title={t('crocodile.whoGuessed')}
          players={players}
          exclude={actor}
          onPick={(player) => {
            setPicking(false)
            game.markGuessed(player)
          }}
          onCancel={() => setPicking(false)}
        />
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({
  actor: { color: theme.accent, fontSize: text.md, fontWeight: '700', textAlign: 'center' },
  levels: {
    flexDirection: 'row',
    padding: space[1],
    gap: space[1],
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  level: {
    flex: 1,
    minHeight: tapTarget,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelLabel: { color: colors.textMuted, fontSize: text.sm, fontWeight: '700' },
  cardSlot: { flex: 1 },
  card: {
    flex: 1,
    borderRadius: radius.card,
    padding: space[6],
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[3],
  },
  croc: { fontSize: 72 },
  hint: { color: theme.onCard, fontSize: text.lg, fontWeight: '700', textAlign: 'center' },
  note: { color: theme.onCard, opacity: 0.75, fontSize: text.sm, textAlign: 'center' },
  levelName: { color: theme.onCard, opacity: 0.75, fontSize: text.sm, fontWeight: '700' },
  word: { color: theme.onCard, fontWeight: '800', textAlign: 'center' },
  actions: { gap: space[3], minHeight: tapTarget * 2 + space[3] },
  footer: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  scores: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', columnGap: space[3] },
  score: { color: colors.textMuted, fontSize: text.sm },
  points: { color: colors.text, fontWeight: '800' },
})
