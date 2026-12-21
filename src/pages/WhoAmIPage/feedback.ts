import { beep } from '../../feedback/feedback'
import { sounds as festive } from '../../feedback/sounds'

/** Who Am I's beeps. The settings dialog can mute them. */
export const sounds = {
  count: () => beep(520, 0.12, 0.08),
  go: () => beep(880, 0.25, 0.08),
  tick: () => beep(1000, 0.05, 0.05, 'square'),
  guessed: festive.cheer,
  missed: () => beep(200, 0.22, 0.06, 'square'),
  timeUp: () => beep(300, 0.5, 0.1, 'sawtooth'),
}
