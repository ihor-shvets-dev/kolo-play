import { useState } from 'react'
import { Button } from '../../components/Button/Button'
import { GameTopBar } from '../../components/GameTopBar/GameTopBar'
import { ScoreBoard } from '../../components/ScoreBoard/ScoreBoard'
import { useTranslation } from 'react-i18next'
import { AnswerScreen, AuthorScreen } from './AnswerScreen'
import { EndScreen } from './EndScreen'
import { JudgeScreen } from './JudgeScreen'
import { RevealScreen } from './RevealScreen'
import { SetupScreen } from './SetupScreen'
import { useWhosCloser } from './useWhosCloser'
import styles from './WhosCloserPage.module.css'

/** Who's Closer: setup, then rounds of answering and revealing until someone wins. */
export function WhosCloserPage() {
  const { t } = useTranslation()
  const actions = useWhosCloser()
  const [confirmingEnd, setConfirmingEnd] = useState(false)
  const { game } = actions

  if (!game) return <SetupScreen game={actions} />
  if (game.phase === 'end') return <EndScreen game={game} actions={actions} />

  const askEnd = () => setConfirmingEnd(true)
  const turnKey = `${game.round}-${game.turn}`

  return (
    <div className={styles.page} style={actions.seatColors}>
      <GameTopBar
        titleAs="p"
        title={t('ui.round', { round: game.round })}
        subtitle={t('ui.playTo', { target: game.target })}
        endLabel={t('whosCloser.quit')}
        onEnd={askEnd}
      />
      {/* The scores stay out of the way until everyone has answered. */}
      {game.phase === 'reveal' && (
        <ScoreBoard
          label={t('ui.scores')}
          players={game.players}
          target={game.target}
          side
          showOnPhone
          className={styles.scores}
        />
      )}
      {game.phase === 'author' && <AuthorScreen key={turnKey} game={game} actions={actions} />}
      {game.phase === 'answer' && <AnswerScreen key={turnKey} game={game} actions={actions} />}
      {game.phase === 'judge' && <JudgeScreen game={game} actions={actions} />}
      {game.phase === 'reveal' && <RevealScreen game={game} actions={actions} onAskEnd={askEnd} />}

      {confirmingEnd && (
        <div className={styles.backdrop}>
          <div
            className={styles.sheet}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-end-title"
          >
            <h2 id="confirm-end-title" className={styles.sheetTitle}>
              {t('whosCloser.confirmEnd.title')}
            </h2>
            <p className={styles.muted}>
              {game.phase === 'reveal'
                ? t('whosCloser.confirmEnd.afterRound')
                : t('whosCloser.confirmEnd.midRound')}
            </p>
            <div className={styles.footerRow}>
              <Button variant="secondary" onClick={() => setConfirmingEnd(false)}>
                {t('whosCloser.confirmEnd.cancel')}
              </Button>
              <Button
                onClick={() => {
                  setConfirmingEnd(false)
                  actions.endGame()
                }}
              >
                {t('whosCloser.confirmEnd.confirm')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
