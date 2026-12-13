import { useEffect, useRef, useState, type RefObject } from 'react'
import { Animated, PanResponder } from 'react-native'

interface Swipe {
  /** Swipes are ignored while false. */
  enabled: boolean
  /** How far (in points) a slow drag must go to count. */
  reach: number
  /** Up is true (got it), down is false (skip). */
  onSwipe: (up: boolean) => void
}

function createResponder(latest: RefObject<Swipe>, offset: Animated.Value) {
  const springBack = () => Animated.spring(offset, { toValue: 0, useNativeDriver: true }).start()
  return PanResponder.create({
    onStartShouldSetPanResponder: () => latest.current.enabled,
    onMoveShouldSetPanResponder: () => latest.current.enabled,
    onPanResponderMove: (_, gesture) => offset.setValue(gesture.dy),
    onPanResponderRelease: (_, gesture) => {
      const { reach, onSwipe } = latest.current
      if (gesture.dy <= -reach || (gesture.vy < -0.5 && gesture.dy < -35)) onSwipe(true)
      else if (gesture.dy >= reach || (gesture.vy > 0.5 && gesture.dy > 35)) onSwipe(false)
      else springBack()
    },
    onPanResponderTerminate: springBack,
  })
}

/**
 * Drag a card up or down: a long enough drag, or a quick flick, counts;
 * anything shorter springs back. Returns the card's offset to animate and the
 * handlers to spread on it.
 */
export function useVerticalSwipe(swipe: Swipe) {
  const [offset] = useState(() => new Animated.Value(0))
  // The handlers are created once, so they read the latest props through a ref.
  const latest = useRef(swipe)
  useEffect(() => {
    latest.current = swipe
  })
  // oxlint-disable-next-line react/refs -- the ref is read only inside the gesture handlers
  const [responder] = useState(() => createResponder(latest, offset))
  return { offset, panHandlers: responder.panHandlers }
}
