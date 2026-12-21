import { useState } from 'react'
import { Button } from '../../components/Button/Button'
import { useTranslation } from 'react-i18next'
import type { Round } from '../../games/guess-the-word/guessTheWord'
import styles from './GuessTheWordPage.module.css'

interface HostSheetProps {
  round: Round
  /** Swap the dealt word for one the host types in. */
  onOwnWord: () => void
  onClose: () => void
}

/** Lets the host peek at the word while holding a box, or type in a word of their own. */
export function HostSheet({ round, onOwnWord, onClose }: HostSheetProps) {
  const { t } = useTranslation()
  const [peeking, setPeeking] = useState(false)
  const show = () => setPeeking(true)
  const hide = () => setPeeking(false)

  return (
    <div className={styles.backdrop}>
      <dialog open className={styles.sheet} aria-labelledby="gtw-host-title">
        <h2 id="gtw-host-title" className={styles.sheetTitle}>
          {t('guessTheWord.hostSheet.title')}
        </h2>
        <p className={styles.muted}>{t('guessTheWord.hostSheet.lead')}</p>
        <button
          type="button"
          className={peeking ? `${styles.peekBox} ${styles.peeking}` : styles.peekBox}
          aria-pressed={peeking}
          onPointerDown={(event) => {
            event.preventDefault()
            show()
          }}
          onPointerUp={hide}
          onPointerLeave={hide}
          onPointerCancel={hide}
          onContextMenu={(event) => event.preventDefault()}
          onKeyDown={(event) => {
            if (event.key === ' ' || event.key === 'Enter') {
              event.preventDefault()
              show()
            }
          }}
          onKeyUp={hide}
          onBlur={hide}
        >
          <span className={styles.peekWord} aria-hidden={!peeking}>
            {peeking ? round.word : round.word.replace(/\S/g, '•')}
          </span>
          <span className={styles.peekHint}>
            {peeking ? t('guessTheWord.hostSheet.release') : t('guessTheWord.hostSheet.hold')}
          </span>
        </button>
        <div className={styles.actions}>
          <Button variant="secondary" onClick={onOwnWord}>
            {t('guessTheWord.ownWord.title')}
          </Button>
          <Button variant="secondary" onClick={onClose}>
            {t('guessTheWord.hostSheet.close')}
          </Button>
        </div>
      </dialog>
    </div>
  )
}
