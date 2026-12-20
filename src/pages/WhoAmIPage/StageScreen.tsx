import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '../../components/Icon/Icon'
import { KeyboardHints } from '../../components/KeyboardHints/KeyboardHints'
import { useKeyboard } from '../../hooks/useKeyboard'
import {
  countGuessed,
  formatTime,
  wordAt,
  type Answer,
  type Mode,
} from '../../games/who-am-i/whoAmI'
import type { YesNoResult } from './useWhoAmI'
import { enterStage, leaveStage, sounds } from './feedback'
import { useElapsed } from './useTimer'
import styles from './WhoAmIPage.module.css'

const COUNTDOWN_FROM = 3
const COUNTDOWN_STEP_MS = 1000
/** How long "Got it!" or "Skip" covers the screen before the next word. */
const FLASH_MS = 550
/** How long the end of a round stays on screen before the result. */
const END_MS = 1300
const LOW_TIME = 10

type Direction = 'up' | 'down'
type Flash = { tone: 'ok' | 'bad' | 'end'; text: string }

interface StageScreenProps {
  mode: Mode
  deck: string[]
  /** Round length in seconds, for the fast mode. */
  duration: number
  onFinishFast: (answers: Answer[]) => void
  /** Yes or no: the word the turn ended on, and the words swapped away before it. */
  onFinishYesNo: (result: YesNoResult) => void
  onQuit: () => void
}

/**
 * The round itself, shown full screen to the other players. A 3-2-1 countdown,
 * then a deck of word cards: with a timer and a swipe up or down (fast), or with a
 * stopwatch and two big buttons (yes or no). Each new word is dealt off the deck and
 * an answered card flies off over the "Got it!" or "Skip" flash. The arrow keys work
 * too, for testing on a laptop.
 */
export function StageScreen({
  mode,
  deck,
  duration,
  onFinishFast,
  onFinishYesNo,
  onQuit,
}: StageScreenProps) {
  const { t } = useTranslation()
  const [count, setCount] = useState(COUNTDOWN_FROM)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [flash, setFlash] = useState<Flash | null>(null)
  /** Fast mode: the round was ended early with the close button. */
  const [ended, setEnded] = useState(false)
  /** Yes or no: how the turn's word went. Kept with the word, which must not change after. */
  const [outcome, setOutcome] = useState<YesNoResult | null>(null)
  /** Yes or no: when the current word came up, since "Another word" restarts the stopwatch. */
  const [wordStart, setWordStart] = useState(0)

  const fast = mode === 'fast'
  const counting = count > 0
  const limit = fast ? duration * 1000 : Infinity
  const elapsed = useElapsed(!counting && !ended && outcome === null, limit)
  const timeUp = elapsed >= limit
  // When time runs out, the word on screen can still be guessed: the round ends after it.
  const lastWord = timeUp && !ended && answers.length <= index
  const over = ended || (timeUp && !lastWord)
  const running = !counting && !over && outcome === null
  const seconds = Math.ceil((limit - elapsed) / 1000)
  const word = wordAt(deck, index)
  const wordMs = elapsed - wordStart
  const canAnswer = running && flash === null
  const shown: Flash | null = over ? { tone: 'end', text: t('whoAmI.stage.timeUp') } : flash

  useEffect(() => {
    void enterStage()
    return leaveStage
  }, [])

  // 3, 2, 1, go.
  useEffect(() => {
    if (count === 0) return
    sounds.count()
    const timer = setTimeout(() => {
      if (count === 1) sounds.go()
      setCount(count - 1)
    }, COUNTDOWN_STEP_MS)
    return () => clearTimeout(timer)
  }, [count])

  // After "Got it!" or "Skip", show the next word. Yes or no ends on the answer instead.
  useEffect(() => {
    if (flash === null || over || outcome !== null) return
    const timer = setTimeout(() => {
      setFlash(null)
      setIndex((at) => at + 1)
    }, FLASH_MS)
    return () => clearTimeout(timer)
  }, [flash, over, outcome])

  // The last seconds tick.
  useEffect(() => {
    if (fast && running && !timeUp && seconds <= LOW_TIME) sounds.tick()
  }, [fast, running, timeUp, seconds])

  useEffect(() => {
    if (timeUp || ended) sounds.timeUp()
  }, [timeUp, ended])

  // Leave the end of the round on screen for a moment, then show the result.
  useEffect(() => {
    if (!over) return
    // A word still on screen when the round ends counts as skipped.
    const final = answers.length > index ? answers : [...answers, { word, guessed: false }]
    const timer = setTimeout(() => onFinishFast(final), END_MS)
    return () => clearTimeout(timer)
  }, [over, answers, index, word, onFinishFast])
  useEffect(() => {
    if (outcome === null) return
    const timer = setTimeout(() => onFinishYesNo(outcome), END_MS)
    return () => clearTimeout(timer)
  }, [outcome, onFinishYesNo])

  const answer = (guessed: boolean) => {
    if (!canAnswer) return
    if (guessed) sounds.guessed()
    else sounds.missed()
    const missed = fast ? 'whoAmI.stage.skippedFlash' : 'whoAmI.stage.notGuessedFlash'
    setFlash({
      tone: guessed ? 'ok' : 'bad',
      text: t(guessed ? 'whoAmI.stage.guessedFlash' : missed),
    })
    if (fast) setAnswers([...answers, { word, guessed }])
    else setOutcome({ word, guessed, ms: wordMs, skipped: deck.slice(0, index) })
  }

  /** Yes or no: the others swap a strange word for the next one, and the stopwatch restarts. */
  const otherWord = () => {
    if (!canAnswer) return
    sounds.missed()
    setIndex(index + 1)
    setWordStart(elapsed)
  }

  /** Ends the turn: fast mode scores what was guessed, yes or no counts as not guessed. */
  const quit = () => {
    if (fast && running) setEnded(true)
    else if (!fast && running) answer(false)
    else if (!over && outcome === null) onQuit()
  }

  useKeyboard((event) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowRight' || event.key === 'Enter') answer(true)
    else if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') {
      if (fast) answer(false)
      else otherWord()
    } else if (event.key === 'Escape') quit()
    else return false
  })

  return (
    <section className={`${styles.stage} ${fast ? styles.stageFast : styles.stageYesNo}`}>
      <h1 className={styles.srOnly}>{t('games.who-am-i.name')}</h1>
      <div className={styles.hud}>
        <button
          type="button"
          className={styles.quit}
          aria-label={t('whoAmI.stage.end')}
          onClick={quit}
        >
          <Icon name="close" size={20} />
        </button>
        <p
          className={`${styles.clock} ${fast && seconds <= LOW_TIME ? styles.hurry : ''}`}
          role="timer"
        >
          {fast ? formatTime(seconds * 1000) : formatTime(wordMs)}
        </p>
        <p className={styles.stageScore}>
          {fast && (
            <>
              <span className={styles.srOnly}>{t('whoAmI.stage.score')}: </span>
              {countGuessed(answers)}
            </>
          )}
        </p>
        {lastWord && (
          <p className={styles.lastWord} aria-live="assertive">
            {t('whoAmI.stage.lastWord')}
          </p>
        )}
      </div>

      {fast ? (
        <SwipeCard
          key={index}
          word={counting ? '' : word}
          enabled={canAnswer}
          gone={flash ? (flash.tone === 'ok' ? 'up' : 'down') : null}
          onAnswer={answer}
        />
      ) : (
        <>
          <div className={styles.wordBox}>
            <div className={styles.deck}>
              <div
                key={index}
                className={`${styles.card} ${styles.cardYesNo}`}
                data-gone={outcome ? (outcome.guessed ? 'up' : 'down') : undefined}
              >
                <WordText word={counting ? '' : word} />
              </div>
            </div>
          </div>
          <div className={styles.zones}>
            <button
              type="button"
              className={`${styles.zone} ${styles.zoneNo}`}
              disabled={!canAnswer}
              onClick={otherWord}
            >
              {t('whoAmI.stage.otherWord')}
            </button>
            <button
              type="button"
              className={`${styles.zone} ${styles.zoneYes}`}
              disabled={!canAnswer}
              onClick={() => answer(true)}
            >
              {t('whoAmI.stage.guessedFlash')}
            </button>
          </div>
        </>
      )}

      <KeyboardHints
        hints={[
          { keys: ['↑', '→'], label: t('keyboard.actions.guessed') },
          {
            keys: ['↓', '←'],
            label: t(fast ? 'keyboard.actions.skip' : 'keyboard.actions.otherWord'),
          },
          { keys: [t('keyboard.keys.esc')], label: t('keyboard.actions.exit') },
        ]}
      />

      {shown && (
        <p className={`${styles.flash} ${styles[`flash_${shown.tone}`]}`} aria-live="assertive">
          {shown.text}
        </p>
      )}
      {counting && (
        <div className={styles.countdown}>
          <p>{t('whoAmI.stage.turn')}</p>
          <p key={count} className={styles.countNumber} aria-live="assertive">
            {count}
          </p>
        </div>
      )}
    </section>
  )
}

/** The word, sized so its longest part always fits on one line. */
function WordText({ word }: { word: string }) {
  const longest = Math.max(4, ...word.split(/[\s-]/).map((part) => part.length))
  return (
    <p className={styles.word} style={{ '--longest': longest } as CSSProperties} aria-live="polite">
      {word}
    </p>
  )
}

interface SwipeCardProps {
  word: string
  enabled: boolean
  /** Where the answered card flies off to. */
  gone: Direction | null
  onAnswer: (guessed: boolean) => void
}

/** Swipe up for "got it", down for "skip". The two labels are buttons as well. */
function SwipeCard({ word, enabled, gone, onAnswer }: SwipeCardProps) {
  const { t } = useTranslation()
  const box = useRef<HTMLDivElement>(null)
  const start = useRef<{ y: number; time: number } | null>(null)
  const [offset, setOffset] = useState(0)
  const [dragging, setDragging] = useState(false)

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!enabled) return
    event.currentTarget.setPointerCapture?.(event.pointerId)
    start.current = { y: event.clientY, time: event.timeStamp }
    setDragging(true)
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (start.current) setOffset(event.clientY - start.current.y)
  }

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const from = start.current
    if (!from) return
    start.current = null
    setDragging(false)
    const distance = event.clientY - from.y
    const speed = distance / Math.max(1, event.timeStamp - from.time)
    const reach = Math.min(110, (box.current?.clientHeight ?? 400) * 0.18)
    if (distance < -reach || (distance < -35 && speed < -0.5)) onAnswer(true)
    else if (distance > reach || (distance > 35 && speed > 0.5)) onAnswer(false)
    else setOffset(0)
  }

  const direction = gone ?? (offset < -30 ? 'up' : offset > 30 ? 'down' : null)
  const shift = gone ? null : `0 ${offset}px`

  return (
    <div ref={box} className={styles.wordBox}>
      <button
        type="button"
        className={styles.swipeHint}
        disabled={!enabled}
        onClick={() => onAnswer(true)}
      >
        <Icon name="arrowUp" size={20} />
        {t('whoAmI.stage.guessed')}
      </button>
      <div className={styles.deck}>
        <div
          className={`${styles.card} ${dragging ? styles.dragging : ''}`}
          data-direction={direction ?? undefined}
          data-gone={gone ?? undefined}
          style={shift ? { translate: shift, rotate: `${offset * 0.03}deg` } : undefined}
          title={t('whoAmI.stage.swipeHint')}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            start.current = null
            setDragging(false)
            setOffset(0)
          }}
        >
          <WordText word={word} />
        </div>
      </div>
      <button
        type="button"
        className={styles.swipeHint}
        disabled={!enabled}
        onClick={() => onAnswer(false)}
      >
        <Icon name="arrowDown" size={20} />
        {t('whoAmI.stage.skip')}
      </button>
    </div>
  )
}
