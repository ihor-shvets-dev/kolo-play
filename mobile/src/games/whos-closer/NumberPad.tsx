import { useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import type { PadKey } from '@shared/games/whos-closer/numberInput'
import { useGameTheme } from '@/theme/themeContext'
import { colors, radius, space, text } from '@/theme/tokens'

interface NumberPadProps {
  onKey: (key: PadKey) => void
  onConfirm: () => void
  confirmLabel: string
  canConfirm: boolean
  /** Shown in closest mode only: answering is optional there. */
  onPass?: () => void
}

const ROWS: readonly (readonly PadKey[])[] = [
  ['1', '2', '3', '⌫'],
  ['4', '5', '6', '±'],
  ['7', '8', '9', '.'],
]

/** A phone-style keypad, so every answer is typed the same way on every phone. */
export function NumberPad({ onKey, onConfirm, confirmLabel, canConfirm, onPass }: NumberPadProps) {
  const { t, i18n } = useTranslation()
  const theme = useGameTheme()
  const labels: Partial<Record<PadKey, string>> = {
    '⌫': t('whosCloser.answer.erase'),
    '±': t('whosCloser.answer.sign'),
    '.': t('whosCloser.answer.decimal'),
  }
  const decimalSign = i18n.language === 'uk' ? ',' : '.'

  const key = (value: PadKey, wide = false) => (
    <Pressable
      key={value}
      accessibilityRole="button"
      accessibilityLabel={labels[value] ?? value}
      onPress={() => onKey(value)}
      style={({ pressed }) => [styles.key, wide && styles.wide, pressed && styles.pressed]}
    >
      <Text style={[styles.keyLabel, labels[value] !== undefined && styles.fnLabel]}>
        {value === '.' ? decimalSign : value}
      </Text>
    </Pressable>
  )

  return (
    <View style={styles.pad}>
      {ROWS.map((row, index) => (
        <View key={index} style={styles.row}>
          {row.map((value) => key(value))}
        </View>
      ))}
      <View style={styles.row}>
        {onPass ? (
          <>
            <Pressable
              accessibilityRole="button"
              onPress={onPass}
              style={({ pressed }) => [styles.key, pressed && styles.pressed]}
            >
              <Text style={styles.passLabel} numberOfLines={1} adjustsFontSizeToFit>
                {t('whosCloser.answer.pass')}
              </Text>
            </Pressable>
            {key('0')}
          </>
        ) : (
          key('0', true)
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !canConfirm }}
          disabled={!canConfirm}
          onPress={onConfirm}
          style={[
            styles.key,
            styles.wide,
            { backgroundColor: theme.accent },
            !canConfirm && styles.disabled,
          ]}
        >
          <Text style={[styles.okLabel, { color: theme.onAccent }]} numberOfLines={1}>
            {confirmLabel} ✓
          </Text>
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  pad: { gap: space[2] },
  row: { flexDirection: 'row', gap: space[2] },
  key: {
    flex: 1,
    height: 56,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
    borderBottomWidth: 2,
    borderBottomColor: colors.border,
  },
  wide: { flex: 2 },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.4 },
  keyLabel: { color: colors.text, fontSize: text.xl, fontWeight: '800' },
  fnLabel: { color: colors.textMuted },
  passLabel: { color: colors.textMuted, fontSize: text.md, fontWeight: '700' },
  okLabel: { fontSize: text.lg, fontWeight: '800' },
})
