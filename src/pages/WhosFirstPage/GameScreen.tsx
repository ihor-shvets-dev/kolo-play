import { useState, type ReactNode } from 'react'
import { Button } from '../../components/Button/Button'
import { useTranslation } from 'react-i18next'
import { GameTopBar } from '../../components/GameTopBar/GameTopBar'
import { Icon } from '../../components/Icon/Icon'
import { ScoreBoard } from '../../components/ScoreBoard/ScoreBoard'
import { KeyboardHints } from '../../components/KeyboardHints/KeyboardHints'
import { CATEGORIES } from '../../games/whos-first/categories/bank'
import type { Game } from '../../games/whos-first/whosFirst'
import { useKeyboard } from '../../hooks/useKeyboard'
import { playerColor } from '../../players/players'
import type { WhosFirst } from './useWhosFirst'
import styles from './WhosFirstPage.module.css'

/**
 * The table: scores on top, then the letter card and the category card. Once
 * both are open, someone taps "Who was first?" and gives the point.
 */
export function GameScreen({ game, whosFirst }: { game: Game; whosFirst: WhosFirst }) {
  const { t } = useTranslation()
  const [picking, setPicking] = useState(false)
  const [confirmingEnd, setConfirmingEnd] = useState(false)
  const category = CATEGORIES.find((entry) => entry.id === game.category)
  const categoryName = whosFirst.categoryNames[game.category]

  const give = (player: number) => {
    setPicking(false)
    whosFirst.award(player)
  }

  // Laptops: Enter opens the next card or the point picker, 1–9 give the point.
  useKeyboard((event) => {
    if (event.key === 'Escape') setPicking(false)
    else if (/^[1-9]$/.test(event.key) && game.phase === 2) give(Number(event.key) - 1)
    else if (event.key === 'Enter' && !picking && !(event.target instanceof HTMLButtonElement)) {
      if (game.phase < 2) whosFirst.reveal()
      else setPicking(true)
    } else return false
  }, !confirmingEnd)

  return (
    <section className={styles.game}>
      <GameTopBar
        title={t('ui.round', { round: game.round })}
        subtitle={t('ui.playTo', { target: game.target })}
        endLabel={t('whosFirst.game.end')}
        onEnd={() => setConfirmingEnd(true)}
      />
      <ScoreBoard
        label={t('ui.scores')}
        players={game.players}
        target={game.target}
        side
        className={styles.scores}
      />

      <div className={styles.cards}>
        <Card
          kind="letter"
          open={game.phase >= 1}
          label={t('whosFirst.game.letter')}
          hint={t('whosFirst.game.tapToOpen')}
          swapLabel={t('whosFirst.game.swapLetter')}
          onOpen={whosFirst.reveal}
          onSwap={whosFirst.swapLetter}
        >
          <span key={game.letter} className={styles.bigLetter}>
            {game.letter}
          </span>
        </Card>
        <Card
          kind="category"
          open={game.phase === 2}
          locked={game.phase === 0}
          label={t('whosFirst.game.category')}
          hint={
            game.phase === 0 ? t('whosFirst.game.openLetterFirst') : t('whosFirst.game.tapToOpen')
          }
          swapLabel={t('whosFirst.game.swapCategory')}
          onOpen={whosFirst.reveal}
          onSwap={whosFirst.swapCategory}
        >
          <span key={game.category} className={styles.categoryContent}>
            <span className={styles.categoryEmoji} aria-hidden="true">
              {category?.emoji}
            </span>
            <span className={styles.categoryText}>{categoryName}</span>
          </span>
        </Card>
      </div>

      <div className={styles.actions}>
        {game.phase === 0 && (
          <Button onClick={whosFirst.reveal}>{t('whosFirst.game.openLetter')}</Button>
        )}
        {game.phase === 1 && (
          <Button className={styles.coral} onClick={whosFirst.reveal}>
            {t('whosFirst.game.openCategory')}
          </Button>
        )}
        {game.phase === 2 && (
          <div className={styles.row}>
            <Button variant="secondary" onClick={whosFirst.skip}>
              {t('whosFirst.game.skip')}
            </Button>
            <Button className={styles.mint} onClick={() => setPicking(true)}>
              {t('whosFirst.game.whoWasFirst')}
            </Button>
          </div>
        )}
      </div>

      <KeyboardHints
        hints={
          game.phase < 2
            ? [{ keys: [t('keyboard.keys.enter')], label: t('keyboard.actions.openCard') }]
            : [
                {
                  keys: [`1–${Math.min(9, game.players.length)}`],
                  label: t('keyboard.actions.givePoint'),
                },
              ]
        }
      />

      {picking && (
        <div className={styles.backdrop}>
          <dialog open className={styles.sheet} aria-labelledby="first-award-title">
            <h2 id="first-award-title" className={styles.sheetTitle}>
              {t('whosFirst.award.title')}
            </h2>
            <p className={styles.muted}>
              {t('whosFirst.award.prompt', { letter: game.letter, category: categoryName })}
            </p>
            <ul className={styles.pickList}>
              {game.players.map((player, index) => (
                <li key={index}>
                  <button type="button" className={styles.pick} onClick={() => give(index)}>
                    <span
                      className={styles.avatar}
                      style={{ background: playerColor(index) }}
                      aria-hidden="true"
                    >
                      {player.name.charAt(0).toLocaleUpperCase()}
                    </span>
                    <span className={styles.pickName}>{player.name}</span>
                    <span className={styles.pickScore}>{player.score}</span>
                    <span className={styles.plus}>+1</span>
                  </button>
                </li>
              ))}
            </ul>
            <Button variant="secondary" onClick={() => setPicking(false)}>
              {t('whosFirst.award.cancel')}
            </Button>
          </dialog>
        </div>
      )}

      {confirmingEnd && (
        <div className={styles.backdrop}>
          <div
            className={styles.sheet}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="first-end-title"
          >
            <h2 id="first-end-title" className={styles.sheetTitle}>
              {t('whosFirst.confirmEnd.title')}
            </h2>
            <p className={styles.muted}>{t('whosFirst.confirmEnd.text')}</p>
            <div className={styles.row}>
              <Button variant="secondary" onClick={() => setConfirmingEnd(false)}>
                {t('whosFirst.confirmEnd.cancel')}
              </Button>
              <Button
                onClick={() => {
                  setConfirmingEnd(false)
                  whosFirst.endEarly()
                }}
              >
                {t('whosFirst.confirmEnd.confirm')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

interface CardProps {
  kind: 'letter' | 'category'
  open: boolean
  locked?: boolean
  label: string
  hint: string
  swapLabel: string
  onOpen: () => void
  onSwap: () => void
  children: ReactNode
}

/** A card that flips over. Face down it's a button; face up it shows its content and a swap button. */
function Card({
  kind,
  open,
  locked = false,
  label,
  hint,
  swapLabel,
  onOpen,
  onSwap,
  children,
}: CardProps) {
  const { t } = useTranslation()
  const classes = [styles.card, styles[kind], open ? styles.open : '', locked ? styles.locked : '']
  return (
    <div className={classes.join(' ')}>
      <div className={styles.inner}>
        <button
          type="button"
          className={`${styles.face} ${styles.back}`}
          disabled={locked}
          inert={open}
          onClick={onOpen}
        >
          <span className={styles.questionMark} aria-hidden="true">
            ?
          </span>
          <span className={styles.faceLabel}>{label}</span>
          <span className={styles.faceHint}>{hint}</span>
        </button>
        <div className={`${styles.face} ${styles.front}`} inert={!open}>
          <span className={styles.frontLabel}>{label}</span>
          <button type="button" className={styles.swap} aria-label={swapLabel} onClick={onSwap}>
            <Icon name="refresh" size={16} />
            <span>{t('whosFirst.game.swap')}</span>
          </button>
          {open && children}
        </div>
      </div>
    </div>
  )
}
