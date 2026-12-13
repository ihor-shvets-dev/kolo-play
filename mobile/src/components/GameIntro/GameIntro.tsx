import { StyleSheet, Text, View } from 'react-native'
import { useGameTheme } from '@/theme/themeContext'
import { colors, space, text } from '@/theme/tokens'

interface GameIntroProps {
  title: string
  tagline?: string
  /** An emoji above the title. */
  art?: string
}

/** The top of a game's first screen: art, name and a one-line pitch. */
export function GameIntro({ title, tagline, art }: GameIntroProps) {
  const theme = useGameTheme()
  return (
    <View style={styles.intro}>
      {art && (
        <Text style={styles.art} aria-hidden>
          {art}
        </Text>
      )}
      <Text accessibilityRole="header" style={[styles.title, { color: theme.accent }]}>
        {title}
      </Text>
      {tagline && <Text style={styles.tagline}>{tagline}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  intro: { alignItems: 'center', gap: space[2], paddingVertical: space[4] },
  art: { fontSize: 64 },
  title: { fontSize: text.xxl, fontWeight: '900', textAlign: 'center' },
  tagline: { color: colors.textMuted, fontSize: text.md, textAlign: 'center', lineHeight: 22 },
})
