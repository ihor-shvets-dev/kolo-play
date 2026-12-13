import { Trans, useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { isLetter, letterCount, type Round } from '@shared/games/guess-the-word/guessTheWord'
import { Button } from '@/components/Button/Button'
import { Screen } from '@/components/Screen/Screen'
import { ScoreBoard } from '@/components/ScoreBoard/ScoreBoard'
import { useGameTheme } from '@/theme/themeContext'
import { colors, radius, space, tapTarget, text } from '@/theme/tokens'
import type { GuessTheWord } from './useGuessTheWord'

interface GameScreenProps {
  game: GuessTheWord
  round: Round
  onHost: () => void
  /** The word is solved: ask who guessed it. */
  onAward: () => void
}

/** The word on the "fridge door", the letters that missed, and a keyboard to guess with. */
export function GameScreen({ game, round, onHost, onAward }: GameScreenProps) {
  const { t } = useTranslation()
  const theme = useGameTheme()
  const { alphabet } = game
  const misses = round.wrong.length

  return (
    <Screen>
      <View style={styles.top}>
        <Trans
          parent={Text}
          style={styles.subtitle}
          i18nKey="guessTheWord.theme"
          values={{
            theme: t(`guessTheWord.themes.${round.theme}`),
            count: letterCount(round, alphabet),
          }}
          components={{ b: <Text style={styles.bold} /> }}
        />
        <Button label={t('guessTheWord.players.end')} variant="ghost" onPress={game.endGame} />
      </View>
      <ScoreBoard label={t('ui.scores')} players={game.players} />

      <View accessibilityLabel={t('guessTheWord.board')} style={styles.board}>
        <Word round={round} game={game} />
        <View style={styles.missRow}>
          <Text style={styles.muted}>
            {t('guessTheWord.misses')} <Text style={styles.bold}>{misses}</Text>
          </Text>
          {!round.over && (
            <Pressable accessibilityRole="button" onPress={onHost} style={styles.host}>
              <Text style={styles.hostLabel}>{t('guessTheWord.host')}</Text>
            </Pressable>
          )}
        </View>
        <View style={styles.missRow}>
          <Text style={styles.muted}>{t('guessTheWord.wrongLetters')}</Text>
          {misses === 0 ? (
            <Text style={styles.muted}>{t('guessTheWord.noMisses')}</Text>
          ) : (
            <Text style={[styles.missList, { color: theme.accent2 }]}>{round.wrong.join(' ')}</Text>
          )}
        </View>
      </View>

      {round.over ? (
        <Result round={round} onAward={onAward} />
      ) : (
        <View accessibilityLabel={t('guessTheWord.keyboard')} style={styles.keys}>
          {alphabet.rows.map((row) => (
            <View key={row} style={styles.keyRow}>
              {[...row].map((letter) => {
                const hit = round.guessed.includes(letter)
                const miss = round.wrong.includes(letter)
                return (
                  <Pressable
                    key={letter}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: hit || miss }}
                    disabled={hit || miss}
                    onPress={() => game.guess(letter)}
                    style={[
                      styles.key,
                      hit && { backgroundColor: theme.cardDeep },
                      miss && [styles.keyMiss, { borderColor: theme.accent2 }],
                    ]}
                  >
                    <Text
                      style={[
                        styles.keyLabel,
                        hit && { color: theme.accent },
                        miss && { color: theme.accent2 },
                      ]}
                    >
                      {letter}
                    </Text>
                  </Pressable>
                )
              })}
            </View>
          ))}
        </View>
      )}

      <View style={styles.actions}>
        <View style={styles.action}>
          <Button
            label={t('guessTheWord.categoriesTitle')}
            variant="secondary"
            onPress={game.openMenu}
          />
        </View>
        <View style={styles.action}>
          <Button label={t('ui.next')} variant="secondary" onPress={game.play} />
        </View>
        {!round.over && (
          <View style={styles.action}>
            <Button
              label={t('guessTheWord.guessed')}
              onPress={() => {
                game.guessWhole()
                onAward()
              }}
            />
          </View>
        )}
      </View>
    </Screen>
  )
}

/** The word as slots. Each word of a phrase stays on one line; guessed letters are green. */
function Word({ round, game }: { round: Round; game: GuessTheWord }) {
  const theme = useGameTheme()
  const groups = round.word.split(' ')
  const longest = Math.max(...groups.map((group) => group.length))
  const size = Math.min(40, Math.floor(330 / Math.max(longest, 6)) - 4)
  // Where each word starts in the phrase (+1 for the space), for stable keys.
  const starts = groups.map((_, index) =>
    groups.slice(0, index).reduce((sum, group) => sum + group.length + 1, 0),
  )
  return (
    <View style={styles.word}>
      {groups.map((group, groupIndex) => (
        <View key={groupIndex} style={styles.group}>
          {[...group].map((char, charIndex) => {
            const at = (starts[groupIndex] ?? 0) + charIndex
            if (!isLetter(game.alphabet, char)) {
              return (
                <Text key={at} style={[styles.symbol, { width: size * 0.6, fontSize: size * 0.7 }]}>
                  {char}
                </Text>
              )
            }
            const guessed = round.guessed.includes(char)
            const open = guessed || round.whole
            const color = guessed ? theme.accent : colors.textMuted
            return (
              <View
                key={at}
                style={[styles.slot, { width: size, height: size * 1.25 }, open && styles.slotOpen]}
              >
                <Text style={[styles.slotLetter, { fontSize: size * 0.75, color }]}>
                  {open ? char : ''}
                </Text>
              </View>
            )
          })}
        </View>
      ))}
    </View>
  )
}

function Result({ round, onAward }: { round: Round; onAward: () => void }) {
  const { t } = useTranslation()
  const misses = round.wrong.length
  const values = { word: round.word, misses }
  const [title, body] = round.whole
    ? [t('guessTheWord.result.whole'), t('guessTheWord.result.wholeText', values)]
    : misses === 0
      ? [t('guessTheWord.result.perfect'), t('guessTheWord.result.perfectText', values)]
      : [t('guessTheWord.result.solved'), t('guessTheWord.result.solvedText', values)]

  return (
    <View accessibilityLiveRegion="polite" style={styles.result}>
      <Text accessibilityRole="header" style={styles.resultTitle}>
        {title}
      </Text>
      <Text style={styles.muted}>{body}</Text>
      <Button label={t('guessTheWord.players.whoGuessed')} onPress={onAward} />
    </View>
  )
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  subtitle: { flex: 1, color: colors.textMuted, fontSize: text.sm },
  bold: { color: colors.text, fontWeight: '800' },
  muted: { color: colors.textMuted, fontSize: text.sm, textAlign: 'center' },
  board: {
    flex: 1,
    justifyContent: 'center',
    gap: space[3],
    padding: space[3],
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  word: { alignItems: 'center', gap: space[2] },
  group: { flexDirection: 'row', gap: 4 },
  slot: {
    borderBottomWidth: 3,
    borderBottomColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotOpen: { borderBottomColor: 'transparent' },
  slotLetter: { fontWeight: '900' },
  symbol: { color: colors.textMuted, fontWeight: '900', textAlign: 'center', alignSelf: 'center' },
  missRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space[2] },
  missList: { fontSize: text.md, fontWeight: '900', letterSpacing: 1 },
  host: { minHeight: tapTarget - 8, paddingHorizontal: space[3], justifyContent: 'center' },
  hostLabel: {
    color: colors.text,
    fontSize: text.sm,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  keys: { gap: 6 },
  keyRow: { flexDirection: 'row', justifyContent: 'center', gap: 4 },
  key: {
    flex: 1,
    maxWidth: 40,
    height: 46,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
  },
  keyMiss: { backgroundColor: colors.surface, borderWidth: 1 },
  keyLabel: { color: colors.text, fontSize: text.md, fontWeight: '800' },
  result: { gap: space[2] },
  resultTitle: { color: colors.text, fontSize: text.xl, fontWeight: '900', textAlign: 'center' },
  actions: { flexDirection: 'row', gap: space[2] },
  action: { flex: 1 },
})
