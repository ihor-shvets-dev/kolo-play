import { useEffect, useState } from 'react'
import { Animated, Easing } from 'react-native'

/** Half a turn, like the web's 0.6 s card flip. */
export const HALF_FLIP_MS = 300

/** A 3D turn around the card's vertical axis: -1 and 1 are edge-on, 0 is face up. */
export function flipStyle(turn: Animated.Value) {
  return {
    transform: [
      { perspective: 1400 },
      {
        rotateY: turn.interpolate({
          inputRange: [-1, 0, 1],
          outputRange: ['-90deg', '0deg', '90deg'],
        }),
      },
    ],
  }
}

/** Turns the card edge-on, calls `swap` to change its face, then turns it back and calls `done`. */
export function turnCard(turn: Animated.Value, swap: () => void, done?: () => void) {
  Animated.timing(turn, {
    toValue: 1,
    duration: HALF_FLIP_MS,
    easing: Easing.in(Easing.cubic),
    useNativeDriver: true,
  }).start(() => {
    swap()
    turn.setValue(-1)
    Animated.timing(turn, {
      toValue: 0,
      duration: HALF_FLIP_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => done?.())
  })
}

/**
 * Flips a card whenever `value` (what its face shows) changes. Returns the face
 * to draw, which only changes when the card is edge-on, so a new word never
 * shows on the old side.
 */
export function useCardFlip<T>(value: T) {
  const [face, setFace] = useState(value)
  const [turn] = useState(() => new Animated.Value(0))

  useEffect(() => {
    if (Object.is(value, face)) return
    turnCard(turn, () => setFace(value))
  }, [value, face, turn])

  return { face, style: flipStyle(turn) }
}
