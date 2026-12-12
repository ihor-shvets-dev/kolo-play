import { Pressable, StyleSheet, Text, type PressableProps } from 'react-native'
import { colors, radius, space, tapTarget, text } from '@/theme/tokens'

interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string
  variant?: 'primary' | 'secondary' | 'ghost'
  /** Fill colour for `primary`, e.g. a game's accent. */
  accent?: string
  onAccent?: string
}

/** The app's one button: a real accessible button with a 48px minimum tap target. */
export function Button({
  label,
  variant = 'primary',
  accent = colors.accent,
  onAccent = colors.onAccent,
  ...props
}: ButtonProps) {
  const isPrimary = variant === 'primary'
  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.base,
        isPrimary && { backgroundColor: accent },
        variant === 'secondary' && styles.secondary,
        pressed && styles.pressed,
      ]}
      {...props}
    >
      <Text style={[styles.label, { color: isPrimary ? onAccent : colors.text }]}>{label}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    minHeight: tapTarget,
    paddingHorizontal: space[6],
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondary: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.75 },
  label: { fontSize: text.md, fontWeight: '700' },
})
