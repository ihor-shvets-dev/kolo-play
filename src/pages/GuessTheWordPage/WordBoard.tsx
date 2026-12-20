import type { CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { isLetter, type Alphabet, type Round } from '../../games/guess-the-word/guessTheWord'
import styles from './GuessTheWordPage.module.css'

/** The "fridge door": the word as slots, and the letters that missed under it. */
export function WordBoard({ round, alphabet }: { round: Round; alphabet: Alphabet }) {
  const { t } = useTranslation()
  const misses = round.wrong.length
  return (
    <section className={styles.board} aria-label={t('guessTheWord.board')}>
      <Word round={round} alphabet={alphabet} />
      <div className={styles.misses}>
        <span className={styles.muted}>{t('guessTheWord.wrongLetters')}</span>
        {misses === 0 ? (
          <span className={styles.empty}>{t('guessTheWord.noMisses')}</span>
        ) : (
          <span className={styles.missList}>
            {round.wrong.map((letter) => (
              <span key={letter} className={styles.missLetter}>
                {letter}
              </span>
            ))}
          </span>
        )}
      </div>
    </section>
  )
}

/** The word as slots. Each word of a phrase stays on one line; guessed letters are green. */
function Word({ round, alphabet }: { round: Round; alphabet: Alphabet }) {
  const groups = round.word.split(' ')
  const longest = Math.max(...groups.map((group) => group.length))
  // Where each word starts in the phrase (+1 for the space), for stable keys.
  const starts = groups.map((_, index) =>
    groups.slice(0, index).reduce((sum, group) => sum + group.length + 1, 0),
  )
  return (
    <p
      className={styles.word}
      style={{ '--longest': longest, '--lines': groups.length } as CSSProperties}
    >
      {groups.map((group, groupIndex) => (
        <span key={groupIndex} className={styles.group}>
          {[...group].map((char, charIndex) => {
            const at = (starts[groupIndex] ?? 0) + charIndex
            if (!isLetter(alphabet, char)) {
              return (
                <span key={at} className={`${styles.slot} ${styles.symbol}`}>
                  {char}
                </span>
              )
            }
            const guessed = round.guessed.includes(char)
            const open = guessed || round.whole
            // After "they got it", letters nobody tried open in gray.
            const tone = guessed ? styles.hit : styles.rest
            return (
              <span
                key={at}
                className={open ? `${styles.slot} ${styles.open} ${tone}` : styles.slot}
              >
                {open ? char : ''}
              </span>
            )
          })}
        </span>
      ))}
    </p>
  )
}

interface LetterKeysProps {
  round: Round
  alphabet: Alphabet
  onGuess: (letter: string) => void
}

/** A chunky on-screen keyboard; tried letters turn green or red and can't be pressed again. */
export function LetterKeys({ round, alphabet, onGuess }: LetterKeysProps) {
  const { t } = useTranslation()
  const widestRow = Math.max(...alphabet.rows.map((row) => [...row].length))
  return (
    <fieldset className={styles.keys} aria-label={t('guessTheWord.keyboard')}>
      {alphabet.rows.map((row) => (
        <div key={row} className={styles.keyRow} style={{ '--keys': widestRow } as CSSProperties}>
          {[...row].map((letter) => {
            const hit = round.guessed.includes(letter)
            const miss = round.wrong.includes(letter)
            return (
              <button
                key={letter}
                type="button"
                className={`${styles.key} ${hit ? styles.keyHit : ''} ${miss ? styles.keyMiss : ''}`}
                disabled={hit || miss}
                onClick={() => onGuess(letter)}
              >
                {letter}
              </button>
            )
          })}
        </div>
      ))}
    </fieldset>
  )
}

/** The word is open: say how it went and ask who guessed it. */
export function Result({ round, onAward }: { round: Round; onAward: () => void }) {
  const { t } = useTranslation()
  const misses = round.wrong.length
  const values = { word: round.word, misses }
  const [title, text] = round.whole
    ? [t('guessTheWord.result.whole'), t('guessTheWord.result.wholeText', values)]
    : misses === 0
      ? [t('guessTheWord.result.perfect'), t('guessTheWord.result.perfectText', values)]
      : [t('guessTheWord.result.solved'), t('guessTheWord.result.solvedText', values)]

  return (
    <div className={styles.result} aria-live="polite">
      <h2>{title}</h2>
      <p>{text}</p>
      <Button onClick={onAward}>{t('guessTheWord.players.whoGuessed')}</Button>
    </div>
  )
}
