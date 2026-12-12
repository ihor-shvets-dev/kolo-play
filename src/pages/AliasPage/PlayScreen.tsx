import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '../../components/Icon/Icon'
import type { Game, Round } from '../../games/alias/alias'
import styles from './AliasPage.module.css'
import { prefersReducedMotion, sounds } from './feedback'
import type { Alias } from './useAlias'
import { useClock } from './useClock'

const COUNTDOWN_FROM = 3
const COUNTDOWN_STEP_MS = 700
const LEAVE_MS = 260
/** Seconds left when the timer turns urgent and starts ticking. */
const LOW_TIME = 10

interface Drag {
  startY: number
  lastY: number
  lastTime: number
  /** Pixels per millisecond, so a quick flick counts even if it is short. */
  velocity: number
}

/** Long words get a smaller font so they always fit in the circle. */
function wordSize(word: string): string {
  if (word.length <= 7) return styles.wordXl
  if (word.length <= 11) return styles.wordLg
  if (word.length <= 16) return styles.wordMd
  return styles.wordSm
}

function formatTime(ms: number): string {
  const seconds = Math.ceil(ms / 1000)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

/**
 * The round itself: a 3-2-1 countdown, then words in a circle that the
 * explaining player swipes up (got it) or down (skip) until the clock runs out.
 * Buttons and the arrow keys do the same as swiping.
 */
export function PlayScreen({ game, round, alias }: { game: Game; round: Round; alias: Alias }) {
  const { t } = useTranslation()
  const { settings } = game
  const team = game.teams[game.turn]
  const stage = useRef<HTMLDivElement>(null)
  const drag = useRef<Drag | null>(null)
  const [count, setCount] = useState(COUNTDOWN_FROM)
  const [paused, setPaused] = useState(false)
  const [offset, setOffset] = useState(0)
  const [leaving, setLeaving] = useState<'up' | 'down' | null>(null)
  const [dragging, setDragging] = useState(false)
  const [height, setHeight] = useState(400)

  const counting = count > 0
  const isLastWord = round.stage === 'lastWord'
  const canAnswer = !counting && !paused && leaving === null && round.current !== null
  const running = !counting && !paused && leaving === null && round.stage === 'play'
  const remaining = useClock(settings.duration * 1000, running)
  const seconds = Math.ceil(remaining / 1000)
  const low = !isLastWord && seconds <= LOW_TIME
  const play = (sound: () => void) => settings.sound && sound()

  // 3, 2, 1, go.
  useEffect(() => {
    if (count === 0) return
    if (settings.sound) sounds.count()
    const timer = setTimeout(() => {
      if (count === 1 && settings.sound) sounds.go()
      setCount(count - 1)
    }, COUNTDOWN_STEP_MS)
    return () => clearTimeout(timer)
  }, [count, settings.sound])

  // Tick through the last seconds, then keep the last word on screen.
  const { timeUp } = alias
  useEffect(() => {
    if (!running) return
    if (seconds <= 0) {
      if (settings.sound) sounds.timeUp()
      timeUp()
    } else if (seconds <= LOW_TIME && settings.sound) {
      sounds.tick(seconds <= 3)
    }
  }, [seconds, running, settings.sound, timeUp])

  // A phone call or a switched tab should not eat the team's time.
  useEffect(() => {
    const pauseWhenHidden = () => {
      if (document.hidden && count === 0) setPaused(true)
    }
    document.addEventListener('visibilitychange', pauseWhenHidden)
    return () => document.removeEventListener('visibilitychange', pauseWhenHidden)
  }, [count])

  // The swipe distances depend on how tall the play area is.
  useEffect(() => {
    const measure = () => setHeight(stage.current?.clientHeight || 400)
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
  const reach = height * 0.22

  const commit = (guessed: boolean) => {
    if (!canAnswer) return
    drag.current = null
    setDragging(false)
    play(guessed ? sounds.guessed : sounds.skipped)
    if (prefersReducedMotion()) {
      setOffset(0)
      alias.answer(guessed)
      return
    }
    setLeaving(guessed ? 'up' : 'down')
    setTimeout(() => {
      alias.answer(guessed)
      setLeaving(null)
      setOffset(0)
    }, LEAVE_MS)
  }

  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      if (counting) return
      if (event.key === 'ArrowUp' && !paused) commit(true)
      else if (event.key === 'ArrowDown' && !paused) commit(false)
      else if (event.key === ' ' || event.key === 'Escape') setPaused((value) => !value)
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  })

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!canAnswer) return
    event.preventDefault()
    event.currentTarget.setPointerCapture?.(event.pointerId)
    drag.current = {
      startY: event.clientY,
      lastY: event.clientY,
      lastTime: event.timeStamp,
      velocity: 0,
    }
    setDragging(true)
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = drag.current
    if (!current) return
    const limit = height / 2 - 30
    const elapsed = event.timeStamp - current.lastTime
    if (elapsed > 0) current.velocity = (event.clientY - current.lastY) / elapsed
    current.lastY = event.clientY
    current.lastTime = event.timeStamp
    setOffset(Math.max(-limit, Math.min(limit, event.clientY - current.startY)))
  }

  const onPointerUp = () => {
    const current = drag.current
    if (!current) return
    drag.current = null
    setDragging(false)
    if (offset <= -reach || (current.velocity < -0.8 && offset < -35)) commit(true)
    else if (offset >= reach || (current.velocity > 0.8 && offset > 35)) commit(false)
    else setOffset(0)
  }

  const onPointerCancel = () => {
    drag.current = null
    setDragging(false)
    setOffset(0)
  }

  const up = leaving === 'up' ? 1 : Math.max(0, Math.min(1, -offset / reach))
  const down = leaving === 'down' ? 1 : Math.max(0, Math.min(1, offset / reach))
  const travel = height / 2
  const shift = leaving === 'up' ? -travel : leaving === 'down' ? travel : offset
  const guessed = round.words.filter((entry) => entry.guessed).length

  return (
    <section className={styles.play}>
      <h1 className={styles.srOnly}>{t('games.alias.name')}</h1>
      <div className={styles.playTop}>
        <button
          type="button"
          className={styles.iconButton}
          aria-label={t('alias.play.pause')}
          disabled={counting}
          onClick={() => setPaused(true)}
        >
          <Icon name="pause" />
        </button>
        <p
          className={`${styles.timer} ${low ? styles.timerLow : ''} ${isLastWord ? styles.timerLast : ''}`}
          role="timer"
        >
          {isLastWord ? t('alias.play.lastWord') : formatTime(remaining)}
        </p>
        <p className={styles.tally}>
          <span className={styles.tallyYes}>
            <span className={styles.srOnly}>{t('alias.play.guessedCount')}: </span>
            {guessed}
          </span>
          <span className={styles.tallyNo}>
            <span className={styles.srOnly}>{t('alias.play.skippedCount')}: </span>
            {round.words.length - guessed}
          </span>
        </p>
      </div>
      <div className={styles.timeBar} aria-hidden="true">
        <span
          className={low ? styles.barLow : undefined}
          style={{
            transform: `scaleX(${isLastWord ? 0 : remaining / (settings.duration * 1000)})`,
          }}
        />
      </div>

      <div
        ref={stage}
        className={styles.stage}
        style={{ '--up': up, '--down': down, '--room': `${height}px` } as CSSProperties}
      >
        <button
          type="button"
          className={`${styles.zone} ${styles.zoneUp}`}
          disabled={!canAnswer}
          onClick={() => commit(true)}
        >
          <Icon name="arrowUp" size={20} />
          {t('alias.play.guessed')}
          <kbd className={styles.kbd}>↑</kbd>
        </button>
        <div className={styles.rail} aria-hidden="true" />
        <div
          className={`${styles.puck} ${leaving ? styles.leaving : ''} ${dragging ? styles.grabbing : ''}`}
          style={{ transform: `translateY(${shift}px)` }}
          title={t('alias.play.swipeHint')}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
          onLostPointerCapture={onPointerUp}
        >
          <div
            className={`${styles.face} ${up >= 1 ? styles.faceYes : ''} ${down >= 1 ? styles.faceNo : ''}`}
          >
            <Icon name="chevronUp" />
            <p
              key={round.current ?? ''}
              className={`${styles.word} ${wordSize(round.current ?? '')}`}
              aria-live="polite"
            >
              {counting ? '' : round.current}
            </p>
            <Icon name="chevronDown" />
          </div>
        </div>
        <button
          type="button"
          className={`${styles.zone} ${styles.zoneDown}`}
          disabled={!canAnswer}
          onClick={() => commit(false)}
        >
          <Icon name="arrowDown" size={20} />
          {t('alias.play.skip')}
          <kbd className={styles.kbd}>↓</kbd>
        </button>
      </div>

      {counting && (
        <div className={styles.overlay}>
          <p key={count} className={styles.count} aria-live="assertive">
            {count}
          </p>
          <p className={styles.muted}>{t('alias.play.explainingTeam', { team: team?.name })}</p>
        </div>
      )}
      {paused && (
        <dialog open className={styles.overlay} aria-labelledby="alias-paused">
          <h2 id="alias-paused" className={styles.overlayTitle}>
            {t('alias.play.paused')}
          </h2>
          <button type="button" className={styles.primary} onClick={() => setPaused(false)}>
            {t('alias.play.resume')}
          </button>
          <button
            type="button"
            className={styles.secondary}
            onClick={() => {
              setPaused(false)
              alias.endRound()
            }}
          >
            {t('alias.play.endRound')}
          </button>
        </dialog>
      )}
    </section>
  )
}
