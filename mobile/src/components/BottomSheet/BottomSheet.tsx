import { useEffect, useState, type ReactNode } from 'react'
import { Animated, Easing, Modal, StyleSheet, type StyleProp, type ViewStyle } from 'react-native'

const SLIDE_MS = 260
/** How far below its place the sheet starts; enough to be off screen on any phone. */
const SLIDE_FROM = 600

interface BottomSheetProps {
  onClose: () => void
  style: StyleProp<ViewStyle>
  children: ReactNode
}

/**
 * A modal sheet at the bottom of the screen. The dimmed backdrop fades in
 * where it is, and only the sheet itself slides up.
 */
export function BottomSheet({ onClose, style, children }: BottomSheetProps) {
  const [offset] = useState(() => new Animated.Value(SLIDE_FROM))

  useEffect(() => {
    Animated.timing(offset, {
      toValue: 0,
      duration: SLIDE_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start()
  }, [offset])

  return (
    <Modal transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <Animated.View style={styles.backdrop}>
        <Animated.View
          accessibilityViewIsModal
          style={[style, { transform: [{ translateY: offset }] }]}
        >
          {children}
        </Animated.View>
      </Animated.View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0, 0, 0, 0.6)' },
})
