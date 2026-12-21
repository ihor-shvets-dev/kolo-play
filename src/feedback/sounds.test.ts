import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { updateSettings } from '../settings/useSettings'
import { unlockAudio } from './feedback'
import { sounds } from './sounds'

/** A stand-in for the Web Audio API that only counts the notes started. */
let notes = 0
class FakeAudioContext {
  state = 'running'
  currentTime = 0
  destination = {}
  resume() {
    return Promise.resolve()
  }
  createOscillator() {
    const param = { setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} }
    return {
      type: 'sine',
      frequency: param,
      connect: () => {},
      start: () => {
        notes += 1
      },
      stop: () => {},
    }
  }
  createGain() {
    const param = { setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} }
    return { gain: param, connect: () => {} }
  }
}

describe('festive sounds', () => {
  beforeEach(() => {
    notes = 0
    vi.stubGlobal('AudioContext', FakeAudioContext)
    updateSettings({ sound: true })
    unlockAudio()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    updateSettings({ sound: true })
  })

  it('grow from a tick to a cheer, and a win is a short fanfare', () => {
    const count = (play: () => void) => {
      notes = 0
      play()
      return notes
    }
    const flip = count(sounds.flip)
    const point = count(sounds.point)
    const cheer = count(sounds.cheer)
    const win = count(sounds.win)

    expect(flip).toBe(1)
    expect(point).toBeGreaterThan(flip)
    expect(cheer).toBeGreaterThan(point)
    // Six horn notes of two tones each: no bells ring on after them.
    expect(win).toBe(12)
  })

  it('stay silent when sound is off', () => {
    updateSettings({ sound: false })
    sounds.win()
    expect(notes).toBe(0)
  })
})
