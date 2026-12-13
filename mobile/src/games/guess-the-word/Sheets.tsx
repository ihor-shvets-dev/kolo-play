import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import {
  checkOwnWord,
  MAX_OWN_LENGTH,
  type OwnWordError,
  type Round,
} from '@shared/games/guess-the-word/guessTheWord'
import { Button } from '@/components/Button/Button'
import { colors, radius, space, tapTarget, text } from '@/theme/tokens'
import type { GuessTheWord } from './useGuessTheWord'

function Sheet({
  title,
  lead,
  children,
  onClose,
}: {
  title: string
  lead: string
  children: ReactNode
  onClose: () => void
}) {
  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet} accessibilityViewIsModal>
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          <Text style={styles.muted}>{lead}</Text>
          {children}
        </View>
      </View>
    </Modal>
  )
}

/** The host types a word with the letters hidden, then hands the phone over. */
export function OwnWordSheet({ game, onClose }: { game: GuessTheWord; onClose: () => void }) {
  const { t } = useTranslation()
  const [word, setWord] = useState('')
  const [shown, setShown] = useState(false)
  const [error, setError] = useState<OwnWordError | null>(null)

  const submit = () => {
    const problem = checkOwnWord(word, game.alphabet)
    if (problem) return setError(problem)
    onClose()
    game.playOwn(word)
  }

  return (
    <Sheet title={t('guessTheWord.own.title')} lead={t('guessTheWord.own.lead')} onClose={onClose}>
      <View style={styles.inputRow}>
        <TextInput
          accessibilityLabel={t('guessTheWord.own.label')}
          style={styles.input}
          value={word}
          maxLength={MAX_OWN_LENGTH}
          autoCapitalize="characters"
          autoCorrect={false}
          autoComplete="off"
          secureTextEntry={!shown}
          placeholder={t('guessTheWord.own.label')}
          placeholderTextColor={colors.textMuted}
          onChangeText={(value) => {
            setWord(value)
            setError(null)
          }}
          onSubmitEditing={submit}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: shown }}
          onPress={() => setShown(!shown)}
          style={styles.peek}
        >
          <Text style={styles.peekLabel}>
            {shown ? t('guessTheWord.own.hide') : t('guessTheWord.own.show')}
          </Text>
        </Pressable>
      </View>
      {error && (
        <Text accessibilityRole="alert" style={styles.error}>
          {t(`guessTheWord.own.errors.${error}`)}
        </Text>
      )}
      <Button label={t('guessTheWord.own.start')} onPress={submit} />
      <Button label={t('guessTheWord.own.cancel')} variant="ghost" onPress={onClose} />
    </Sheet>
  )
}

/** Lets the host peek at the word while holding a box, or end the round when someone names it. */
export function HostSheet({
  game,
  round,
  onClose,
}: {
  game: GuessTheWord
  round: Round
  onClose: () => void
}) {
  const { t } = useTranslation()
  const [peeking, setPeeking] = useState(false)

  return (
    <Sheet
      title={t('guessTheWord.hostSheet.title')}
      lead={t('guessTheWord.hostSheet.lead')}
      onClose={onClose}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: peeking }}
        onPressIn={() => setPeeking(true)}
        onPressOut={() => setPeeking(false)}
        style={[styles.peekBox, peeking && styles.peeking]}
      >
        <Text style={styles.peekWord}>{peeking ? round.word : round.word.replace(/\S/g, '•')}</Text>
        <Text style={styles.muted}>
          {peeking ? t('guessTheWord.hostSheet.release') : t('guessTheWord.hostSheet.hold')}
        </Text>
      </Pressable>
      <Button
        label={t('guessTheWord.hostSheet.whole')}
        onPress={() => {
          onClose()
          game.guessWhole()
        }}
      />
      <Button label={t('guessTheWord.hostSheet.close')} variant="ghost" onPress={onClose} />
    </Sheet>
  )
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0, 0, 0, 0.6)' },
  sheet: {
    gap: space[3],
    padding: space[4],
    paddingBottom: space[8],
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    backgroundColor: colors.surfaceRaised,
  },
  title: { color: colors.text, fontSize: text.lg, fontWeight: '800' },
  muted: { color: colors.textMuted, fontSize: text.sm, lineHeight: 20 },
  inputRow: { flexDirection: 'row', gap: space[2] },
  input: {
    flex: 1,
    minHeight: tapTarget,
    paddingHorizontal: space[4],
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: text.lg,
    fontWeight: '700',
  },
  peek: {
    minHeight: tapTarget,
    paddingHorizontal: space[3],
    borderRadius: radius.md,
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  peekLabel: { color: colors.text, fontSize: text.sm, fontWeight: '700' },
  error: { color: colors.danger, fontSize: text.sm },
  peekBox: {
    alignItems: 'center',
    gap: space[2],
    padding: space[6],
    borderRadius: radius.lg,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  peeking: { borderStyle: 'solid', borderColor: colors.text },
  peekWord: { color: colors.text, fontSize: text.xl, fontWeight: '900', letterSpacing: 2 },
})
