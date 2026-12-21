import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ActionBar } from '../../components/ActionBar/ActionBar'
import { Button } from '../../components/Button/Button'
import { GameTopBar } from '../../components/GameTopBar/GameTopBar'
import { vibrate } from '../../feedback/feedback'
import { KeyboardHints } from '../../components/KeyboardHints/KeyboardHints'
import { useKeyboard } from '../../hooks/useKeyboard'
import {
  currentQuestion,
  finish,
  pick,
  skip,
  turnPlayer,
  type Game,
  type Side,
} from '../../games/would-you-rather/wouldYouRather'
import { playerColor } from '../../players/players'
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

/** From 64rem the options sit side by side, so the arrow keys follow them left and right. */
const isWide = () => globalThis.matchMedia?.('(min-width: 64rem)').matches ?? false

interface PlayScreenProps {
  game: Game
  onChange: (game: Game) => void
}

/**
 * One question at a time, each on a card from a stack, and every player answers it in
 * turn: the card holds the two options as two big buttons. The picked one grows and
 * glows; after the last player's pick the card flies off towards it and the next card
 * rises from the stack. The flag ends the game and shows who answered alike.
 * Keys: ↑/← or 1 for the first option, ↓/→ or 2 for the second, Space to skip.
 */
export function PlayScreen({ game, onChange }: PlayScreenProps) {
  const { t } = useTranslation()
  const [picked, setPicked] = useState<Side | null>(null)
  const question = currentQuestion(game)
  const player = turnPlayer(game)
  const wide = isWide()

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
    vibrate(12)
    setPicked(side)
  }
  const onSkip = () => picked === null && onChange(skip(game))
  const onFinish = () => picked === null && onChange(finish(game))
  const turn = `${game.index}-${game.picks.length}`
  /** The last player on this card: their pick throws it off the table. */
  const lastPick = game.picks.length === game.players.length - 1
  /** Questions after this one, for the cards in the stack. */
  const left = game.deck.length - game.index - 1

  useKeyboard((event) => {
    if (['ArrowUp', 'ArrowLeft', '1'].includes(event.key)) choose('a')
    else if (['ArrowDown', 'ArrowRight', '2'].includes(event.key)) choose('b')
    else if (event.key === ' ') onSkip()
    else return false
  })

  if (!question) return null
  const state = picked === 'a' ? styles.pickedA : picked === 'b' ? styles.pickedB : ''

  return (
    <section className={`${styles.play} ${state} ${lastPick ? styles.lastPick : ''}`}>
      <GameTopBar
        title={
          <span key={turn} className={styles.turn} style={{ color: playerColor(player) }}>
            {game.players[player]}
          </span>
        }
        subtitle={t(`wouldYouRather.categories.${question.category}`)}
        endLabel={t('wouldYouRather.play.finish')}
        onEnd={onFinish}
      />
      <div className={styles.track} aria-hidden="true">
        <span style={{ width: `${(game.index / game.deck.length) * 100}%` }} />
      </div>

      <div className={styles.deck}>
        {/* The cards still to come peek out from under the one in play. */}
        {left > 1 && <span className={`${styles.stacked} ${styles.stacked2}`} aria-hidden="true" />}
        {left > 0 && <span className={`${styles.stacked} ${styles.stacked1}`} aria-hidden="true" />}
        {/* A new key deals a new card for every question; the last pick throws the old one off. */}
        <div key={game.index} className={styles.card}>
          <button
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
            type="button"
            className={`${styles.half} ${styles.halfB}`}
            onClick={() => choose('b')}
          >
            <span className={`${styles.option} ${sizeClass(question.b)}`}>{question.b}</span>
          </button>
        </div>
      </div>

      <ActionBar>
        <Button variant="secondary" onClick={onSkip}>
          {t('wouldYouRather.play.skip')}
        </Button>
      </ActionBar>

      <KeyboardHints
        hints={[
          { keys: [wide ? '←' : '↑', '1'], label: t('keyboard.actions.first') },
          { keys: [wide ? '→' : '↓', '2'], label: t('keyboard.actions.second') },
          { keys: [t('keyboard.keys.space')], label: t('keyboard.actions.skip') },
        ]}
      />
    </section>
  )
}
