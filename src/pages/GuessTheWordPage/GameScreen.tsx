import { useState } from 'react'
import { Button } from '../../components/Button/Button'
import { GameTopBar } from '../../components/GameTopBar/GameTopBar'
import { Icon } from '../../components/Icon/Icon'
import { ScoreBoard } from '../../components/ScoreBoard/ScoreBoard'
import { Trans, useTranslation } from 'react-i18next'
import { UKRAINIAN_KEYS } from '../../games/guess-the-word/alphabets'
import { isLetter, letterCount, type Round } from '../../games/guess-the-word/guessTheWord'
import { useKeyboard } from '../../hooks/useKeyboard'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { KeyboardHints } from '../../components/KeyboardHints/KeyboardHints'
import styles from './GuessTheWordPage.module.css'
import type { GuessTheWord } from './useGuessTheWord'
import { LetterKeys, Result, WordBoard } from './WordBoard'

/** A phone turned sideways: the word fills the screen, to show it round the table. */
const LANDSCAPE_PHONE = '(orientation: landscape) and (max-height: 30rem)'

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
export function GameScreen(props: GameScreenProps) {
  const { game, round, paused, onAward } = props
  const { alphabet } = game
  const landscape = useMediaQuery(LANDSCAPE_PHONE)

  // Laptops: type letters directly. Ukrainian works even with an English system layout.
  useKeyboard((event) => {
    if (event.key === 'Enter' && round.over) return onAward()
    let letter = event.key.toLocaleUpperCase()
    if (!isLetter(alphabet, letter) && game.language === 'uk')
      letter = UKRAINIAN_KEYS[event.code] ?? ''
    if (!isLetter(alphabet, letter)) return false
    game.guess(letter)
  }, !paused)

  return landscape ? <LandscapeScreen {...props} /> : <PortraitScreen {...props} />
}

function PortraitScreen({ game, round, onHost, onAward }: GameScreenProps) {
  const { t } = useTranslation()
  const { alphabet } = game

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
      <ScoreBoard
        label={t('ui.scores')}
        players={game.players}
        target={game.target}
        side
        className={styles.scores}
      />
      <div className={styles.meta}>
        <p className={styles.score} aria-live="polite">
          {t('guessTheWord.misses')} <strong>{round.wrong.length}</strong>
        </p>
        {!round.over && (
          <button type="button" className={styles.ghost} onClick={onHost}>
            {t('guessTheWord.host')}
          </button>
        )}
      </div>

      <WordBoard round={round} alphabet={alphabet} />

      {round.over ? (
        <Result round={round} onAward={onAward} />
      ) : (
        <LetterKeys round={round} alphabet={alphabet} onGuess={game.guess} />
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

/**
 * Sideways on a phone: the word as big as the screen allows, for everyone round the
 * table to read. The letters slide up only when someone names one.
 */
function LandscapeScreen({ game, round, onHost, onAward }: GameScreenProps) {
  const { t } = useTranslation()
  const [keysOpen, setKeysOpen] = useState(false)
  const { alphabet } = game

  return (
    <section className={styles.stage}>
      <h1 className={styles.srOnly}>{t('games.guess-the-word.name')}</h1>
      <div className={styles.stageBar}>
        <p className={styles.stageInfo}>
          <Trans
            i18nKey="guessTheWord.theme"
            values={{
              theme: t(`guessTheWord.themes.${round.theme}`),
              count: letterCount(round, alphabet),
            }}
            components={{ b: <strong /> }}
          />
        </p>
        <button
          type="button"
          className={styles.stageEnd}
          aria-label={t('guessTheWord.players.end')}
          onClick={game.endGame}
        >
          <Icon name="flag" />
        </button>
      </div>

      <WordBoard round={round} alphabet={alphabet} />

      <div className={styles.stageActions}>
        {round.over ? (
          <>
            <Button variant="secondary" onClick={game.nextWord}>
              {t('ui.next')}
            </Button>
            <Button onClick={onAward}>{t('guessTheWord.players.whoGuessed')}</Button>
          </>
        ) : (
          <>
            <Button variant="secondary" onClick={onHost}>
              {t('guessTheWord.host')}
            </Button>
            <Button variant="secondary" onClick={game.nextWord}>
              {t('ui.next')}
            </Button>
            <Button variant="secondary" aria-expanded={keysOpen} onClick={() => setKeysOpen(true)}>
              {t('guessTheWord.pickLetter')}
            </Button>
            <Button
              onClick={() => {
                game.guessWhole()
                onAward()
              }}
            >
              {t('guessTheWord.guessed')}
            </Button>
          </>
        )}
      </div>

      {keysOpen && !round.over && (
        <div className={styles.stageKeys}>
          <LetterKeys
            round={round}
            alphabet={alphabet}
            onGuess={(letter) => {
              setKeysOpen(false)
              game.guess(letter)
            }}
          />
          <button
            type="button"
            className={styles.stageClose}
            aria-label={t('guessTheWord.hideLetters')}
            onClick={() => setKeysOpen(false)}
          >
            <Icon name="close" />
          </button>
        </div>
      )}
    </section>
  )
}
