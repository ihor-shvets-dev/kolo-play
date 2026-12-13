import { StyleSheet, Text, View } from 'react-native'
import { playerColor, radius } from '@/theme/tokens'

const SIZES = { sm: 32, md: 44, lg: 64 } as const

/** A coloured square with the player's initial. Each player keeps one colour all game. */
export function PlayerAvatar({
  name,
  index,
  size = 'md',
}: {
  name: string
  index: number
  size?: keyof typeof SIZES
}) {
  const side = SIZES[size]
  return (
    <View
      aria-hidden
      style={[styles.avatar, { width: side, height: side, backgroundColor: playerColor(index) }]}
    >
      <Text style={[styles.initial, { fontSize: side * 0.45 }]}>
        {(name.trim()[0] ?? '?').toLocaleUpperCase()}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  avatar: { borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  initial: { color: '#ffffff', fontWeight: '900' },
})
