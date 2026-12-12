import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LEVELS, MIN_PLAYERS } from '@shared/games/crocodile/crocodile'
import { MAX_PLAYERS, type PlayersError } from '@shared/players/players'
import { Button } from '@/components/Button/Button'
import { GameResults } from '@/components/GameResults/GameResults'
import { HowToPlay } from '@/components/HowToPlay/HowToPlay'
import { PickPlayerSheet } from '@/components/PickPlayerSheet/PickPlayerSheet'
import { PlayerList } from '@/components/PlayerList/PlayerList'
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

export function CrocodileScreen() {
  const game = useCrocodile()
  if (game.state.phase === 'setup') return <SetupScreen game={game} />
  if (game.state.phase === 'over') return <ResultsScreen game={game} />
  return <PlayScreen game={game} />
}

function SetupScreen({ game }: { game: Crocodile }) {
  const { t } = useTranslation()
  const [error, setError] = useState<PlayersError | null>(null)

  return (
    <SafeAreaView style={styles.page} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <HowToPlay
          accent={theme.accent}
          steps={RULES.map((rule) => t(`crocodile.rules.${rule}`))}
        />
        <Text accessibilityRole="header" style={styles.subtitle}>
          {t('crocodile.setup.title')}
        </Text>
        <PlayerList
          minPlayers={MIN_PLAYERS}
          maxPlayers={MAX_PLAYERS}
          onEdit={() => setError(null)}
        />
      </ScrollView>
      {error && (
        <Text accessibilityRole="alert" style={styles.error}>
          {t(`players.errors.${error}`, { max: MAX_PLAYERS })}
        </Text>
      )}
      <Button
        label={t('crocodile.setup.start')}
        accent={theme.accent}
        onAccent={theme.onAccent}
        onPress={() => setError(game.start())}
      />
    </SafeAreaView>
  )
}

function ResultsScreen({ game }: { game: Crocodile }) {
  const { t } = useTranslation()
  return (
    <SafeAreaView style={styles.page} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <GameResults players={game.state.players} accent={theme.accent} />
      </ScrollView>
      <Button
        label={t('crocodile.end.playAgain')}
        accent={theme.accent}
        onAccent={theme.onAccent}
        onPress={game.playAgain}
      />
      <Button
        label={t('crocodile.end.changePlayers')}
        variant="secondary"
        onPress={game.changePlayers}
      />
    </SafeAreaView>
  )
}

function PlayScreen({ game }: { game: Crocodile }) {
  const { t } = useTranslation()
  const [picking, setPicking] = useState(false)
  const { level, current, players, actor } = game.state
  const isOpen = current !== null

  return (
    <SafeAreaView style={styles.page} edges={['bottom', 'left', 'right']}>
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

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          isOpen
            ? t('crocodile.card.wordLabel', { word: current })
            : t('crocodile.card.closedLabel')
        }
        accessibilityLiveRegion="polite"
        onPress={game.reveal}
        style={[styles.card, { backgroundColor: isOpen ? theme.cardDeep : theme.card }]}
      >
        {isOpen ? (
          <>
            <Text style={styles.levelName}>{t(`crocodile.levelName.${level}`)}</Text>
            <Text
              style={[styles.word, { fontSize: wordSize(current) }]}
              adjustsFontSizeToFit
              numberOfLines={3}
            >
              {current}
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

      <View style={styles.actions}>
        {isOpen && (
          <>
            <Button
              label={t('crocodile.guessed')}
              accent={theme.accent}
              onAccent={theme.onAccent}
              onPress={() => setPicking(true)}
            />
            <Button label={t('crocodile.skip')} variant="secondary" onPress={game.skip} />
          </>
        )}
      </View>

      <View style={styles.footer}>
        <View style={styles.scores} accessibilityLabel={t('crocodile.scores')}>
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
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, padding: space[4], gap: space[3], backgroundColor: colors.bg },
  scroll: { gap: space[3], paddingBottom: space[4] },
  subtitle: { color: colors.text, fontSize: text.lg, fontWeight: '700' },
  error: { color: colors.danger, fontSize: text.sm, textAlign: 'center' },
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
