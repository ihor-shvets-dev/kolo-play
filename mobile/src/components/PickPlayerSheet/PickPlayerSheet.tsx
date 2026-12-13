import { useTranslation } from 'react-i18next'
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { Button } from '@/components/Button/Button'
import { colors, playerColor, radius, space, tapTarget, text } from '@/theme/tokens'

interface PickPlayerSheetProps {
  title: string
  /** A line under the title, e.g. the round's letter and category. */
  text?: string
  players: readonly { name: string }[]
  /** A player who can't be picked, such as the one acting. */
  exclude?: number
  onPick: (player: number) => void
  onCancel: () => void
}

/** A bottom sheet that asks which player scored. */
export function PickPlayerSheet({
  title,
  text: note,
  players,
  exclude,
  onPick,
  onCancel,
}: PickPlayerSheetProps) {
  const { t } = useTranslation()
  return (
    <Modal transparent animationType="slide" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          {note && <Text style={styles.note}>{note}</Text>}
          {players.map((player, index) =>
            index === exclude ? null : (
              <Pressable
                key={index}
                accessibilityRole="button"
                onPress={() => onPick(index)}
                style={styles.player}
              >
                <View style={[styles.dot, { backgroundColor: playerColor(index) }]} />
                <Text style={styles.name}>{player.name}</Text>
              </Pressable>
            ),
          )}
          <Button label={t('players.cancel')} variant="ghost" onPress={onCancel} />
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0, 0, 0, 0.6)' },
  sheet: {
    gap: space[2],
    padding: space[4],
    paddingBottom: space[8],
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    backgroundColor: colors.surfaceRaised,
  },
  title: { color: colors.text, fontSize: text.lg, fontWeight: '700', marginBottom: space[2] },
  player: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: tapTarget,
    paddingHorizontal: space[4],
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  note: { color: colors.textMuted, fontSize: text.sm, marginBottom: space[2] },
  dot: { width: 12, height: 12, borderRadius: radius.full },
  name: { color: colors.text, fontSize: text.md, fontWeight: '600' },
})
