import type { CSSProperties } from 'react'
import { Button } from '../../components/Button/Button'
import { GameTopBar } from '../../components/GameTopBar/GameTopBar'
import { ScoreBoard } from '../../components/ScoreBoard/ScoreBoard'
import { Trans, useTranslation } from 'react-i18next'
import { UKRAINIAN_KEYS } from '../../games/guess-the-word/alphabets'
import { isLetter, letterCount, type Round } from '../../games/guess-the-word/guessTheWord'
import { useKeyboard } from '../../hooks/useKeyboard'
import { KeyboardHints } from '../../components/KeyboardHints/KeyboardHints'
import styles from './GuessTheWordPage.module.css'
import type { GuessTheWord } from './useGuessTheWord'

interface GameScreenProps {
  game: GuessTheWord
  round: Round
  /** A sheet is open on top, so the physical keyboard must not guess letters. */
  paused: boolean
  onHost: () => void
  /** The word is solved: ask who guessed it. */
  onAward: () => void
}

/** The word on the "fridge door", the letters that missed, and a keyboard to guess with. */
export function GameScreen({ game, round, paused, onHost, onAward }: GameScreenProps) {
  const { t } = useTranslation()
  const { alphabet } = game
  const misses = round.wrong.length
  const widestRow = Math.max(...alphabet.rows.map((row) => [...row].length))

  // Laptops: type letters directly. Ukrainian works even with an English system layout.
  useKeyboard((event) => {
    if (event.key === 'Enter' && round.over) return onAward()
    let letter = event.key.toLocaleUpperCase()
    if (!isLetter(alphabet, letter) && game.language === 'uk')
      letter = UKRAINIAN_KEYS[event.code] ?? ''
    if (!isLetter(alphabet, letter)) return false
    game.guess(letter)
  }, !paused)

  return (
    <section className={styles.screen}>
      <GameTopBar
        title={t('games.guess-the-word.name')}
        subtitle={
          <Trans
            i18nKey="guessTheWord.theme"
            values={{
              theme: t(`guessTheWord.themes.${round.theme}`),
              count: letterCount(round, alphabet),
            }}
            components={{ b: <strong /> }}
          />
        }
        endLabel={t('guessTheWord.players.end')}
        onEnd={game.endGame}
      />
      <ScoreBoard label={t('ui.scores')} players={game.players} side className={styles.scores} />
      <div className={styles.meta}>
        <p className={styles.score} aria-live="polite">
          {t('guessTheWord.misses')} <strong>{misses}</strong>
        </p>
        {!round.over && (
          <button type="button" className={styles.ghost} onClick={onHost}>
            {t('guessTheWord.host')}
          </button>
        )}
      </div>

      <section className={styles.board} aria-label={t('guessTheWord.board')}>
        <Word round={round} game={game} />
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

      {round.over ? (
        <Result round={round} onAward={onAward} />
      ) : (
        <fieldset className={styles.keys} aria-label={t('guessTheWord.keyboard')}>
          {alphabet.rows.map((row) => (
            <div
              key={row}
              className={styles.keyRow}
              style={{ '--keys': widestRow } as CSSProperties}
            >
              {[...row].map((letter) => {
                const hit = round.guessed.includes(letter)
                const miss = round.wrong.includes(letter)
                return (
                  <button
                    key={letter}
                    type="button"
                    className={`${styles.key} ${hit ? styles.keyHit : ''} ${miss ? styles.keyMiss : ''}`}
                    disabled={hit || miss}
                    onClick={() => game.guess(letter)}
                  >
                    {letter}
                  </button>
                )
              })}
            </div>
          ))}
        </fieldset>
      )}

      <div className={styles.actions}>
        <Button variant="secondary" onClick={game.openMenu}>
          {t('guessTheWord.categoriesTitle')}
        </Button>
        <Button variant="secondary" onClick={game.nextWord}>
          {t('ui.next')}
        </Button>
        {!round.over && (
          <Button
            onClick={() => {
              game.guessWhole()
              onAward()
            }}
          >
            {t('guessTheWord.guessed')}
          </Button>
        )}
      </div>

      <KeyboardHints
        hints={
          round.over
            ? [{ keys: [t('keyboard.keys.enter')], label: t('keyboard.actions.next') }]
            : [{ keys: [t('keyboard.keys.letters')], label: t('keyboard.actions.typeLetters') }]
        }
      />
    </section>
  )
}

/** The word as slots. Each word of a phrase stays on one line; guessed letters are green. */
function Word({ round, game }: { round: Round; game: GuessTheWord }) {
  const groups = round.word.split(' ')
  const longest = Math.max(...groups.map((group) => group.length))
  // Where each word starts in the phrase (+1 for the space), for stable keys.
  const starts = groups.map((_, index) =>
    groups.slice(0, index).reduce((sum, group) => sum + group.length + 1, 0),
  )
  return (
    <p className={styles.word} style={{ '--longest': longest } as CSSProperties}>
      {groups.map((group, groupIndex) => (
        <span key={groupIndex} className={styles.group}>
          {[...group].map((char, charIndex) => {
            const at = (starts[groupIndex] ?? 0) + charIndex
            if (!isLetter(game.alphabet, char)) {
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

function Result({ round, onAward }: { round: Round; onAward: () => void }) {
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
