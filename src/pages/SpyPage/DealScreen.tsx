import { Icon } from '../../components/Icon/Icon'
import { KeyboardHints } from '../../components/KeyboardHints/KeyboardHints'
import { useEffect, useRef, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { categoryOf, isSpy, type Deal } from '../../games/spy/spy'
import { useKeyboard } from '../../hooks/useKeyboard'
import styles from './SpyPage.module.css'
import { useLocationName } from './useLocationName'

interface DealScreenProps {
  deal: Deal
  /** Player names, in dealing order. */
  names: readonly string[]
  onDone: () => void
  onExit: () => void
}

/** Card states: face down, face up, then flipping back and sliding off the table. */
type CardState = 'closed' | 'open' | 'flippingBack' | 'gone'

const FLIP_BACK_MS = 280
const SLIDE_AWAY_MS = 380
/** Ignores a second tap this soon after opening, so nobody flips past their card by accident. */
const OPEN_GUARD_MS = 450

function prefersMotion(): boolean {
  return globalThis.matchMedia?.('(prefers-reduced-motion: no-preference)').matches ?? false
}

/** Pass-the-phone dealing: each player opens their card, reads it and closes it. */
export function DealScreen({ deal, names, onDone, onExit }: DealScreenProps) {
  const { t } = useTranslation()
  const { name } = useLocationName()
  const [player, setPlayer] = useState(0)
  const [card, setCard] = useState<CardState>('closed')
  const [confirmingExit, setConfirmingExit] = useState(false)
  const openedAt = useRef(0)
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), [])

  const later = (ms: number, run: () => void) => {
    timers.current.push(window.setTimeout(run, ms))
  }

  const nextPlayer = () => {
    if (player + 1 >= deal.players) return onDone()
    setPlayer(player + 1)
    setCard('closed')
  }

  const tap = () => {
    if (card === 'closed') {
      openedAt.current = Date.now()
      setCard('open')
    } else if (card === 'open') {
      if (!prefersMotion()) return nextPlayer()
      if (Date.now() - openedAt.current < OPEN_GUARD_MS) return
      setCard('flippingBack')
      later(FLIP_BACK_MS, () => {
        setCard('gone')
        later(SLIDE_AWAY_MS, nextPlayer)
      })
    }
  }

  // Laptops: Space flips the card, Esc asks to leave. The exit sheet keeps its own buttons.
  useKeyboard((event) => {
    if (event.key === ' ' && !event.repeat) tap()
    else if (event.key === 'Escape') setConfirmingExit(true)
    else return false
  }, !confirmingExit)

  const number = player + 1
  const playerName = names[player] ?? String(number)
  const spy = isSpy(deal, player)
  const category = categoryOf(deal.location)
  const cardsLeft = Math.min(deal.players - player - 1, 3)
  const label =
    card === 'closed'
      ? t('spy.cardClosed', { name: playerName })
      : spy
        ? t('spy.openSpyLabel')
        : t('spy.openLocationLabel', { location: name(deal.location) })

  return (
    <section className={styles.screen}>
      <div className={styles.topbar}>
        <button
          type="button"
          className={styles.exit}
          aria-label={t('spy.exit')}
          onClick={() => setConfirmingExit(true)}
        >
          <Icon name="exit" />
        </button>
        <h1 className={styles.who}>
          <Trans
            i18nKey="spy.progress"
            values={{ name: playerName, current: number, total: deal.players }}
            components={{ b: <strong /> }}
          />
        </h1>
      </div>

      <div className={styles.table}>
        {Array.from({ length: cardsLeft }, (_, index) => cardsLeft - index).map((depth) => (
          <div
            key={depth}
            className={styles.layer}
            style={{
              transform: `translate(${depth * 5}px, ${depth * 7}px) rotate(${(depth % 2 ? 1.6 : -1.2) * depth}deg)`,
            }}
          />
        ))}
        <button
          key={player}
          type="button"
          className={[
            styles.card,
            card === 'open' ? styles.flipped : '',
            card === 'gone' ? styles.gone : '',
          ].join(' ')}
          aria-label={label}
          onClick={tap}
        >
          <span className={`${styles.face} ${styles.front}`} aria-hidden="true">
            <span className={styles.tab} />
            <span className={styles.ruled}>
              <i />
              <i />
              <i />
              <i />
            </span>
            <span className={styles.owner}>{playerName}</span>
            <span className={styles.hint}>{t('spy.tapToOpen')}</span>
          </span>
          <span className={`${styles.face} ${styles.back}`} aria-hidden="true">
            {card !== 'closed' &&
              (spy ? (
                <>
                  <span className={styles.label}>{playerName}</span>
                  <span className={styles.stamp}>
                    {t('spy.spyStamp')}
                    <small>{t('spy.spyUnknown')}</small>
                  </span>
                  <span className={styles.note}>{t('spy.spyNote')}</span>
                  <span className={styles.closeHint}>{t('spy.tapToClose')}</span>
                </>
              ) : (
                <>
                  <span className={styles.label}>
                    {t('spy.yourLocation', { name: playerName })}
                  </span>
                  <span className={styles.place}>{name(deal.location)}</span>
                  <span className={styles.meta}>
                    {category && t('spy.category', { category: t(`spy.categories.${category}`) })}
                    <br />
                    {t('spy.warning')}
                  </span>
                  <span className={styles.closeHint}>{t('spy.tapToClose')}</span>
                </>
              ))}
          </span>
        </button>
      </div>

      <KeyboardHints
        hints={[
          {
            keys: [t('keyboard.keys.space')],
            label: t(
              card === 'closed' ? 'keyboard.actions.openCard' : 'keyboard.actions.closeCard',
            ),
          },
          { keys: [t('keyboard.keys.esc')], label: t('keyboard.actions.exit') },
        ]}
      />

      {confirmingExit && (
        <div className={styles.backdrop}>
          <div
            className={styles.sheet}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="spy-exit"
          >
            <h2 id="spy-exit" className={styles.sheetTitle}>
              {t('spy.exitTitle')}
            </h2>
            <p className={styles.muted}>{t('spy.exitText')}</p>
            <button type="button" className={styles.primary} onClick={onExit}>
              {t('spy.exitConfirm')}
            </button>
            <button type="button" className={styles.ghost} onClick={() => setConfirmingExit(false)}>
              {t('spy.exitCancel')}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
