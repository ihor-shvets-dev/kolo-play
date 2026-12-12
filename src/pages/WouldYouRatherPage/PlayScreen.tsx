import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '../../components/Icon/Icon'
import { KeyboardHints } from '../../components/KeyboardHints/KeyboardHints'
import { useKeyboard } from '../../hooks/useKeyboard'
import {
  back,
  currentQuestion,
  pick,
  skip,
  type Game,
  type Side,
} from '../../games/would-you-rather/wouldYouRather'
import styles from './WouldYouRatherPage.module.css'

/** How long the picked side glows before the next question. */
const PICK_MS = 560
const PICK_MS_REDUCED = 120

/** Shorter options get bigger type, so both halves feel full. */
function sizeClass(text: string): string | undefined {
  if (text.length <= 9) return styles.sizeXl
  if (text.length <= 20) return styles.sizeLg
  if (text.length <= 42) return styles.sizeMd
  return styles.sizeSm
}

function vibrate() {
  try {
    globalThis.navigator?.vibrate?.(12)
  } catch {
    // No vibration is fine.
  }
}

interface PlayScreenProps {
  game: Game
  onChange: (game: Game) => void
  onExit: () => void
}

/**
 * One question at a time: the screen splits into two halves, each a big
 * button. The picked half grows and glows, then the next question fades in.
 * Keys: ↑ or 1 for the top, ↓ or 2 for the bottom, → or Space to skip,
 * ← or Backspace to go back, Esc to leave.
 */
export function PlayScreen({ game, onChange, onExit }: PlayScreenProps) {
  const { t } = useTranslation()
  const [picked, setPicked] = useState<Side | null>(null)
  const question = currentQuestion(game)

  useEffect(() => {
    if (picked === null) return
    const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const timer = setTimeout(
      () => {
        setPicked(null)
        onChange(pick(game, picked))
      },
      reduced ? PICK_MS_REDUCED : PICK_MS,
    )
    return () => clearTimeout(timer)
  }, [picked, game, onChange])

  const choose = (side: Side) => {
    if (picked !== null) return
    vibrate()
    setPicked(side)
  }
  const onSkip = () => picked === null && onChange(skip(game))
  const onBack = () => picked === null && onChange(back(game))

  useKeyboard((event) => {
    if (event.key === 'ArrowUp' || event.key === '1') choose('a')
    else if (event.key === 'ArrowDown' || event.key === '2') choose('b')
    else if (event.key === 'ArrowRight' || event.key === ' ') onSkip()
    else if (event.key === 'ArrowLeft' || event.key === 'Backspace') onBack()
    else if (event.key === 'Escape') onExit()
    else return false
  })

  if (!question) return null
  const state = picked === 'a' ? styles.pickedA : picked === 'b' ? styles.pickedB : ''

  return (
    <section className={`${styles.play} ${state}`}>
      <span className={`${styles.glow} ${styles.glowA}`} aria-hidden="true" />
      <span className={`${styles.glow} ${styles.glowB}`} aria-hidden="true" />
      <div className={styles.track} aria-hidden="true">
        <span style={{ width: `${(game.index / game.deck.length) * 100}%` }} />
      </div>

      <div className={`${styles.bar} ${styles.barTop}`}>
        <button
          type="button"
          className={styles.pill}
          aria-label={t('wouldYouRather.play.exit')}
          onClick={onExit}
        >
          <Icon name="close" size={18} />
        </button>
        <h1 className={styles.meta}>
          {t(`wouldYouRather.categories.${question.category}`)}
          <span>
            {t('wouldYouRather.play.progress', {
              current: game.index + 1,
              total: game.deck.length,
            })}
          </span>
        </h1>
        <span className={styles.barSpacer} />
      </div>

      <button
        key={`a-${game.index}`}
        type="button"
        className={`${styles.half} ${styles.halfA}`}
        onClick={() => choose('a')}
      >
        <span className={`${styles.option} ${sizeClass(question.a)}`}>{question.a}</span>
      </button>
      <div className={styles.middle}>
        <span className={styles.or}>{t('wouldYouRather.play.or')}</span>
      </div>
      <button
        key={`b-${game.index}`}
        type="button"
        className={`${styles.half} ${styles.halfB}`}
        onClick={() => choose('b')}
      >
        <span className={`${styles.option} ${sizeClass(question.b)}`}>{question.b}</span>
      </button>

      <div className={`${styles.bar} ${styles.barBottom}`}>
        <button type="button" className={styles.pill} disabled={game.index === 0} onClick={onBack}>
          {t('wouldYouRather.play.back')}
        </button>
        <button type="button" className={styles.pill} onClick={onSkip}>
          {t('wouldYouRather.play.skip')}
        </button>
      </div>

      <KeyboardHints
        hints={[
          { keys: ['↑', '1'], label: t('keyboard.actions.first') },
          { keys: ['↓', '2'], label: t('keyboard.actions.second') },
          { keys: ['→'], label: t('keyboard.actions.skip') },
          { keys: ['←'], label: t('keyboard.actions.back') },
        ]}
      />
    </section>
  )
}
