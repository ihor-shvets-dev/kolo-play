import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  checkOwnWord,
  MAX_OWN_LENGTH,
  type OwnWordError,
} from '../../games/guess-the-word/guessTheWord'
import styles from './GuessTheWordPage.module.css'
import type { GuessTheWord } from './useGuessTheWord'

/** The host types a word with the letters hidden, then hands the phone over. */
export function OwnWordSheet({ game, onClose }: { game: GuessTheWord; onClose: () => void }) {
  const { t } = useTranslation()
  const [word, setWord] = useState('')
  const [shown, setShown] = useState(false)
  const [error, setError] = useState<OwnWordError | null>(null)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const problem = checkOwnWord(word, game.alphabet)
    if (problem) return setError(problem)
    onClose()
    game.playOwn(word)
  }

  return (
    <div className={styles.backdrop}>
      <dialog open className={styles.sheet} aria-labelledby="gtw-own-title">
        <form onSubmit={submit}>
          <h2 id="gtw-own-title" className={styles.sheetTitle}>
            {t('guessTheWord.own.title')}
          </h2>
          <p className={styles.muted}>{t('guessTheWord.own.lead')}</p>
          <label className={styles.field} htmlFor="gtw-own-word">
            {t('guessTheWord.own.label')}
          </label>
          <div className={styles.inputRow}>
            <input
              id="gtw-own-word"
              className={shown ? styles.input : `${styles.input} ${styles.secret}`}
              value={word}
              maxLength={MAX_OWN_LENGTH}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              // oxlint-disable-next-line jsx-a11y/no-autofocus -- the sheet exists only to type this word
              autoFocus
              onChange={(event) => {
                setWord(event.target.value)
                setError(null)
              }}
            />
            <button
              type="button"
              className={styles.peek}
              aria-pressed={shown}
              onClick={() => setShown((value) => !value)}
            >
              {shown ? t('guessTheWord.own.hide') : t('guessTheWord.own.show')}
            </button>
          </div>
          {error && (
            <p className={styles.error} role="alert">
              {t(`guessTheWord.own.errors.${error}`)}
            </p>
          )}
          <div className={styles.actions}>
            <button type="button" className={styles.secondary} onClick={onClose}>
              {t('guessTheWord.own.cancel')}
            </button>
            <button type="submit" className={styles.primary}>
              {t('guessTheWord.own.start')}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  )
}
