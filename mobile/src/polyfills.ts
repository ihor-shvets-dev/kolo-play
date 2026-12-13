// Hermes in Expo Go has no Web Crypto. The shared `secureRandom` (who is the
// spy) needs `crypto.getRandomValues`, so it gets the one from expo-crypto.
import { getRandomValues } from 'expo-crypto'

const current = (globalThis as { crypto?: Partial<Crypto> }).crypto
if (typeof current?.getRandomValues !== 'function') {
  Object.defineProperty(globalThis, 'crypto', {
    value: { ...current, getRandomValues },
    configurable: true,
  })
}
