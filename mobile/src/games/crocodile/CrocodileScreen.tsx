import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native'
import { DIFFICULTIES, MIN_PLAYERS, type Mode } from '@shared/games/crocodile/crocodile'
import { CROCODILE_TEAMS } from '@shared/games/alias/teamGame'
import { MAX_PLAYERS, type PlayersError } from '@shared/players/players'
import { Button } from '@/components/Button/Button'
import { useCardFlip } from '@/components/FlipCard/useCardFlip'
import { GameResults } from '@/components/GameResults/GameResults'
import { FormError } from '@/components/FormError/FormError'
import { GameIntro } from '@/components/GameIntro/GameIntro'
import { HowToPlay } from '@/components/HowToPlay/HowToPlay'
import { ModePicker } from '@/components/ModePicker/ModePicker'
import { OptionGroup } from '@/components/OptionGroup/OptionGroup'
import { PickPlayerSheet } from '@/components/PickPlayerSheet/PickPlayerSheet'
import { PlayerList } from '@/components/PlayerList/PlayerList'
import { Screen } from '@/components/Screen/Screen'
import { ScreenLayout } from '@/components/ScreenLayout/ScreenLayout'
import { SettingsSection } from '@/components/SettingsSection/SettingsSection'
import { StepHeader } from '@/components/StepHeader/StepHeader'
import { TeamRounds } from '../alias/AliasScreen'
import { useAlias } from '../alias/useAlias'
import { useCrocodile, type Crocodile } from './useCrocodile'
import { gameTheme } from '@/theme/gameThemes'
import { colors, radius, space, tapTarget, text } from '@/theme/tokens'

const theme = gameTheme('crocodile')
const RULES = ['act', 'guess', 'skip'] as const
const TEAM_RULES = ['teams', 'act', 'clock', 'win'] as const
const MODES = [
  { value: 'players', emoji: '🎭' },
  { value: 'teams', emoji: '⏱️' },
] as const satisfies readonly { value: Mode; emoji: string }[]

/** Long words get a smaller font so they always fit on the card. */
function wordSize(word: string): number {
  if (word.length <= 6) return 56
  if (word.length <= 10) return 44
  if (word.length <= 18) return 34
  return 26
}

type SetupStep = 'intro' | 'players' | 'settings'

/**
 * Crocodile: act out the word without a sound. Everyone for themselves (whoever
 * guesses acts next), or in teams against the clock, which plays Alias's rounds.
 */
export function CrocodileScreen() {
  const game = useCrocodile()
  const [step, setStep] = useState<SetupStep>('intro')
  if (game.state.mode === 'teams') return <TeamsGame game={game} />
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

function TeamsGame({ game }: { game: Crocodile }) {
  const { t } = useTranslation()
  const alias = useAlias(CROCODILE_TEAMS)
  return (
    <TeamRounds
      alias={alias}
      home={
        <>
          <Intro game={game} />
          <HowToPlay
            defaultOpen
            steps={TEAM_RULES.map((rule) => t(`crocodile.teamRules.${rule}`))}
          />
        </>
      }
    />
  )
}

/** The title and the choice between playing alone or in teams. */
function Intro({ game }: { game: Crocodile }) {
  const { t } = useTranslation()
  return (
    <>
      <GameIntro art="🐊" title={t('games.crocodile.name')} />
      <ModePicker
        label={t('crocodile.modeLabel')}
        value={game.state.mode}
        modes={MODES.map(({ value, emoji }) => ({
          value,
          emoji,
          title: t(`crocodile.modes.${value}.title`),
          description: t(`crocodile.modes.${value}.description`),
        }))}
        onChange={game.setMode}
      />
    </>
  )
}

/** The opening screen with the rules, then the players, then the word difficulty. */
function SetupScreen({ game, step, onStep }: SetupScreenProps) {
  const { t } = useTranslation()
  const [error, setError] = useState<PlayersError | null>(null)
  const errorText = error && (
    <FormError>{t(`players.errors.${error}`, { max: MAX_PLAYERS })}</FormError>
  )

  if (step === 'intro') {
    return (
      <ScreenLayout footer={<Button label={t('ui.newGame')} onPress={() => onStep('players')} />}>
        <Intro game={game} />
        <HowToPlay defaultOpen steps={RULES.map((rule) => t(`crocodile.rules.${rule}`))} />
      </ScreenLayout>
    )
  }

  if (step === 'settings') {
    return (
      <ScreenLayout
        header={
          <StepHeader
            title={t('ui.settings')}
            step={{ current: 2, total: 2 }}
            onBack={() => onStep('players')}
          />
        }
        footer={
          <>
            {errorText}
            <Button
              label={t('crocodile.setup.start')}
              onPress={() => {
                const playersError = game.start()
                setError(playersError)
                if (playersError) onStep('players')
              }}
            />
          </>
        }
      >
        <SettingsSection title={t('crocodile.difficulty')}>
          <OptionGroup
            label={t('crocodile.difficulty')}
            value={game.state.difficulty}
            options={DIFFICULTIES.map((difficulty) => ({
              value: difficulty,
              label: t(`crocodile.difficulties.${difficulty}.name`),
              note: t(`crocodile.difficulties.${difficulty}.example`),
            }))}
            onChange={game.setDifficulty}
          />
        </SettingsSection>
      </ScreenLayout>
    )
  }

  return (
    <ScreenLayout
      header={
        <StepHeader
          title={t('ui.players')}
          step={{ current: 1, total: 2 }}
          onBack={() => onStep('intro')}
        />
      }
      footer={
        <>
          {errorText}
          <Button
            label={t('ui.next')}
            onPress={() => {
              const playersError = game.checkPlayers()
              setError(playersError)
              if (!playersError) onStep('settings')
            }}
          />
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
  const { current, players, actor } = game.state
  const { level } = game
  const isOpen = current !== null
  // The card turns over like on the web; `shown` is the word on its face right now.
  const { face: shown, style: flip } = useCardFlip(current)

  return (
    <Screen>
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
              {level && <Text style={styles.levelName}>{t(`crocodile.levelName.${level}`)}</Text>}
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
