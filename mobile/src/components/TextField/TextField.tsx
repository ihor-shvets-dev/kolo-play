import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native'
import { colors, radius, space, tapTarget, text } from '@/theme/tokens'

interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string
  /** Keep the label for screen readers only. */
  hideLabel?: boolean
}

/** A labelled text input on the surface colour. */
export function TextField({ label, hideLabel = false, multiline, ...props }: TextFieldProps) {
  return (
    <View style={styles.field}>
      {!hideLabel && <Text style={styles.label}>{label}</Text>}
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        multiline={multiline}
        style={[styles.input, multiline && styles.multiline]}
        {...props}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  field: { gap: space[1] },
  label: { color: colors.text, fontSize: text.sm, fontWeight: '700' },
  input: {
    minHeight: tapTarget,
    paddingHorizontal: space[4],
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: text.md,
  },
  multiline: { minHeight: 96, paddingTop: space[3], textAlignVertical: 'top' },
})
