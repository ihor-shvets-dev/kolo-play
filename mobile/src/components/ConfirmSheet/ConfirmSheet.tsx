import { StyleSheet, Text } from 'react-native'
import { BottomSheet } from '@/components/BottomSheet/BottomSheet'
import { Button } from '@/components/Button/Button'
import { colors, radius, space, text } from '@/theme/tokens'

interface ConfirmSheetProps {
  title: string
  text?: string
  confirmLabel: string
  cancelLabel: string
  onConfirm: () => void
  onCancel: () => void
}

/** A bottom sheet that asks before something can't be undone, like ending a game. */
export function ConfirmSheet(props: ConfirmSheetProps) {
  return (
    <BottomSheet onClose={props.onCancel} style={styles.sheet}>
      <Text accessibilityRole="header" style={styles.title}>
        {props.title}
      </Text>
      {props.text && <Text style={styles.text}>{props.text}</Text>}
      <Button label={props.confirmLabel} onPress={props.onConfirm} />
      <Button label={props.cancelLabel} variant="ghost" onPress={props.onCancel} />
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  sheet: {
    gap: space[3],
    padding: space[4],
    paddingBottom: space[8],
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    backgroundColor: colors.surfaceRaised,
  },
  title: { color: colors.text, fontSize: text.lg, fontWeight: '800' },
  text: { color: colors.textMuted, fontSize: text.md, lineHeight: 22 },
})
