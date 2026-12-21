import styles from './AnswerButtons.module.css'

interface AnswerButtonsProps {
  /** While hidden, the buttons keep their space, so the card above never jumps. */
  visible: boolean
  skipLabel: string
  onSkip: () => void
  guessedLabel: string
  onGuessed: () => void
}

/** The two answers under a word card: another word on the left, guessed on the right. */
export function AnswerButtons({
  visible,
  skipLabel,
  onSkip,
  guessedLabel,
  onGuessed,
}: AnswerButtonsProps) {
  return (
    <div className={styles.answers}>
      {visible && (
        <>
          <button type="button" className={styles.skip} onClick={onSkip}>
            {skipLabel}
          </button>
          <button type="button" className={styles.guessed} onClick={onGuessed}>
            {guessedLabel}
          </button>
        </>
      )}
    </div>
  )
}
