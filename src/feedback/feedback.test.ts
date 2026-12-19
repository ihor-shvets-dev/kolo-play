import { afterEach, describe, expect, it, vi } from 'vitest'
import { updateSettings } from '../settings/useSettings'
import { vibrate } from './feedback'

describe('vibrate', () => {
  const original = navigator.vibrate

  afterEach(() => {
    Object.defineProperty(navigator, 'vibrate', { configurable: true, value: original })
  })

  function stubVibrate() {
    const spy = vi.fn<(pattern: VibratePattern) => boolean>(() => true)
    Object.defineProperty(navigator, 'vibrate', { configurable: true, value: spy })
    return spy
  }

  it('buzzes when vibration is on', () => {
    const spy = stubVibrate()
    vibrate(30)
    expect(spy).toHaveBeenCalledWith(30)
  })

  it('stays still when the player turned vibration off', () => {
    const spy = stubVibrate()
    updateSettings({ vibration: false })
    vibrate(30)
    expect(spy).not.toHaveBeenCalled()
  })
})
