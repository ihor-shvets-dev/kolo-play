import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AnswerButtons } from '../../components/AnswerButtons/AnswerButtons'
import { CardWord } from '../../components/CardWord/CardWord'
import { FlipCard } from '../../components/FlipCard/FlipCard'
import { GameTopBar } from '../../components/GameTopBar/GameTopBar'
import { KeyboardHints } from '../../components/KeyboardHints/KeyboardHints'
import { PauseOverlay } from '../../components/PauseOverlay/PauseOverlay'
import { ScoreBoard } from '../../components/ScoreBoard/ScoreBoard'
import {
  currentGuesser,
  currentLap,
  formatTime,
  scoreboard,
  wordAt,
  type Match,
} from '../../games/who-am-i/whoAmI'
import { useKeyboard } from '../../hooks/useKeyboard'
import { useWhenHidden } from '../../hooks/useWhenHidden'
import { sounds } from './feedback'
import { useElapsed } from './useElapsed'
import type { WhoAmI } from './useWhoAmI'
import styles from './WhoAmIPage.module.css'

const COUNTDOWN_FROM = 3
const COUNTDOWN_STEP_MS = 1000

/**
 * One turn. The card waits face down for the guesser to take the phone; a tap starts
 * 3-2-1 while they turn the screen away, then it flips to the word and the stopwatch
 * runs until they guess it.
 */
export function TurnScreen({ game, match }: { game: WhoAmI; match: Match }) {
  const { t } = useTranslation()
  const [deck] = useState(game.dealDeck)
  const [index, setIndex] = useState(0)
  /** Seconds left of 3-2-1: null before the tap, 0 once the word is out. */
  const [count, setCount] = useState<number | null>(null)
  const [paused, setPaused] = useState(false)
  /** When the current word came up, since another word restarts the stopwatch. */
  const [wordStart, setWordStart] = useState(0)

  const closed = count === null
  const open = count === 0
  const playing = open && !paused
  const elapsed = useElapsed(playing)
  const ms = elapsed - wordStart
  const name = currentGuesser(match)
  const word = wordAt(deck, index)

  // 3, 2, 1, go.
  useEffect(() => {
    if (count === null || count === 0 || paused) return
    sounds.count()
    const timer = setTimeout(() => {
      if (count === 1) sounds.go()
      setCount(count - 1)
    }, COUNTDOWN_STEP_MS)
    return () => clearTimeout(timer)
  }, [count, paused])

  // A phone call or a switched tab should not eat the guesser's time.
  const pause = useCallback(() => setPaused(true), [])
  useWhenHidden(pause, !closed)

  const openCard = () => setCount(COUNTDOWN_FROM)

  const finish = (guessed: boolean) => {
    if (guessed) sounds.guessed()
    game.finishTurn({ word, guessed, ms }, deck.slice(0, index))
  }

  /** The others swap a strange word for the next one, and the stopwatch restarts. */
  const otherWord = () => {
    sounds.skipped()
    setIndex(index + 1)
    setWordStart(elapsed)
  }

  // Laptops: Space opens the card, then pauses; ↑ and ↓ answer, like the buttons under it.
  useKeyboard((event) => {
    if (event.key === ' ' && closed) openCard()
    else if ((event.key === ' ' || event.key === 'Escape') && !closed) setPaused(!paused)
    else if (event.key === 'ArrowUp' && playing) finish(true)
    else if (event.key === 'ArrowDown' && playing) otherWord()
    else return false
  })

  return (
    <section className={styles.page}>
      <GameTopBar
        title={t('ui.round', { round: currentLap(match) })}
        subtitle={`${t('whoAmI.turn.guesser', { name })} · ${t('ui.playTo', { target: match.target })}`}
        icon={closed ? 'flag' : 'pause'}
        endLabel={closed ? t('whoAmI.turn.end') : t('ui.pause.button')}
        onEnd={closed ? game.endGame : pause}
      />
      <div className={styles.side}>
        <ScoreBoard label={t('ui.scores')} players={scoreboard(match)} target={match.target} side />
      </div>

      <p className={open ? styles.clock : `${styles.clock} ${styles.clockIdle}`} role="timer">
        {formatTime(ms)}
      </p>

      <div className={styles.card}>
        <FlipCard
          open={open}
          label={
            open
              ? t('whoAmI.card.wordLabel', { word })
              : closed
                ? `${t('whoAmI.card.closedLabel')}. ${t('whoAmI.turn.guesser', { name })}. ${t('whoAmI.card.hint')}`
                : `${count}. ${t('whoAmI.card.turnScreen')}`
          }
          onClick={closed ? openCard : undefined}
          back={
            closed ? (
              <>
                <span className={styles.face}>🤔</span>
                <span className={styles.guesser}>{t('whoAmI.turn.guesser', { name })}</span>
                <span className={styles.hint}>{t('whoAmI.card.hint')}</span>
              </>
            ) : (
              <>
                {/* A new key restarts the pop animation for every number and word. */}
                <span key={count} className={styles.count}>
                  {count || ''}
                </span>
                <span className={styles.hint}>{t('whoAmI.card.turnScreen')}</span>
              </>
            )
          }
          front={
            open && (
              <span key={index} className={styles.word}>
                <CardWord word={word} />
              </span>
            )
          }
        />
      </div>

      <div className={styles.actions}>
        <AnswerButtons
          visible={open}
          skipLabel={t('whoAmI.turn.otherWord')}
          onSkip={otherWord}
          guessedLabel={t('whoAmI.turn.guessed')}
          onGuessed={() => finish(true)}
        />
      </div>

      <KeyboardHints
        hints={[
          {
            keys: [t('keyboard.keys.space')],
            label: t(closed ? 'keyboard.actions.openCard' : 'keyboard.actions.pause'),
          },
          ...(open
            ? [
                { keys: ['↑'], label: t('keyboard.actions.guessed') },
                { keys: ['↓'], label: t('keyboard.actions.otherWord') },
              ]
            : []),
        ]}
      />

      {paused && (
        <PauseOverlay onResume={() => setPaused(false)} onEndRound={() => finish(false)} />
      )}
    </section>
  )
}
