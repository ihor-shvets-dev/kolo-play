import { beep } from '../../feedback/feedback'
import { sounds as festive } from '../../feedback/sounds'

/** Who Am I's beeps. The settings dialog can mute them. */
export const sounds = {
  count: () => beep(520, 0.12, 0.08),
  go: () => beep(880, 0.25, 0.08),
  guessed: festive.cheer,
  skipped: () => beep(200, 0.22, 0.06, 'square'),
}
