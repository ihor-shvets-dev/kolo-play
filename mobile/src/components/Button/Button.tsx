import { Pressable, StyleSheet, Text, type PressableProps } from 'react-native'
import { useGameTheme } from '@/theme/themeContext'
import { colors, radius, space, tapTarget, text } from '@/theme/tokens'

interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string
  variant?: 'primary' | 'secondary' | 'ghost'
  /** Fill colour for `primary`. Defaults to the current game's accent. */
  accent?: string
  onAccent?: string
}

/** The app's one button: a real accessible button with a 48px minimum tap target. */
export function Button({
  label,
  variant = 'primary',
  accent,
  onAccent,
  disabled,
  ...props
}: ButtonProps) {
  const theme = useGameTheme()
  const isPrimary = variant === 'primary'
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        isPrimary && { backgroundColor: accent ?? theme.accent },
        variant === 'secondary' && styles.secondary,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
      {...props}
    >
      <Text
        style={[
          styles.label,
          { color: isPrimary ? (onAccent ?? theme.onAccent) : colors.text },
          variant === 'ghost' && styles.ghostLabel,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    minHeight: tapTarget + 4,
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
  disabled: { opacity: 0.4 },
  label: { fontSize: text.md, fontWeight: '800', textAlign: 'center' },
  ghostLabel: { color: colors.textMuted, fontWeight: '700' },
})
