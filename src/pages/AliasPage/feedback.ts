import { beep } from '../../feedback/feedback'

/** Alias's timer beeps. The settings dialog can mute them. */
export const sounds = {
  tick: (urgent: boolean) => beep(urgent ? 1040 : 820, 0.06, 0.06),
  count: () => beep(660, 0.08, 0.06),
  go: () => beep(1200, 0.15, 0.08),
  guessed: () => {
    beep(980, 0.09, 0.07)
    beep(1320, 0.12, 0.05)
  },
  skipped: () => beep(300, 0.12, 0.07, 'triangle'),
  timeUp: () => beep(440, 0.4, 0.1, 'triangle'),
  win: () => {
    beep(660, 0.12)
    setTimeout(() => beep(880, 0.12), 130)
    setTimeout(() => beep(1320, 0.25), 260)
  },
}
