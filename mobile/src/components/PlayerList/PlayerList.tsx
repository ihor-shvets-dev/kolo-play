import { useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import {
  addPlayer,
  MAX_NAME_LENGTH,
  MAX_PLAYERS,
  removePlayer,
  renamePlayer,
} from '@shared/players/players'
import { usePlayers } from '@/players/usePlayers'
import { colors, playerColor, radius, space, tapTarget, text } from '@/theme/tokens'

interface PlayerListProps {
  minPlayers: number
  maxPlayers: number
  /** Called on every change, so the screen can clear an old error. */
  onEdit?: () => void
}

/** Edits the shared player list, the same one every game starts from. */
export function PlayerList({ minPlayers, maxPlayers, onEdit }: PlayerListProps) {
  const { t } = useTranslation()
  const { names, setPlayers } = usePlayers(minPlayers)
  const update = (next: string[]) => {
    onEdit?.()
    setPlayers(next)
  }

  return (
    <View style={styles.list}>
      <Text style={styles.lead}>
        {t('players.lead', { min: minPlayers, max: maxPlayers })} {t('players.shared')}
      </Text>
      {names.map((name, index) => {
        const number = index + 1
        return (
          <View key={index} style={styles.row}>
            <Text style={[styles.number, { color: playerColor(index) }]} aria-hidden>
              {number}
            </Text>
            <TextInput
              style={styles.input}
              value={name}
              maxLength={MAX_NAME_LENGTH}
              autoCorrect={false}
              placeholder={t('players.placeholder', { number })}
              placeholderTextColor={colors.textMuted}
              accessibilityLabel={t('players.label', { number })}
              onChangeText={(value) => update(renamePlayer(names, index, value))}
            />
            {names.length > minPlayers && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('players.remove', { number })}
                onPress={() => update(removePlayer(names, index))}
                style={styles.remove}
              >
                <Text style={styles.removeIcon}>✕</Text>
              </Pressable>
            )}
          </View>
        )
      })}
      {names.length < Math.min(maxPlayers, MAX_PLAYERS) && (
        <Pressable
          accessibilityRole="button"
          onPress={() => update(addPlayer(names))}
          style={styles.add}
        >
          <Text style={styles.addLabel}>+ {t('players.add')}</Text>
        </Pressable>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  list: { gap: space[2] },
  lead: { color: colors.textMuted, fontSize: text.sm, marginBottom: space[2] },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingHorizontal: space[3],
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  number: { width: 20, fontSize: text.md, fontWeight: '800', textAlign: 'center' },
  input: { flex: 1, minHeight: tapTarget, color: colors.text, fontSize: text.md },
  remove: {
    minWidth: tapTarget,
    minHeight: tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeIcon: { color: colors.textMuted, fontSize: text.md },
  add: {
    minHeight: tapTarget,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addLabel: { color: colors.textMuted, fontSize: text.md, fontWeight: '600' },
})
