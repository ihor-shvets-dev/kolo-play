import { useTranslation } from 'react-i18next'
import { ActionBar } from '../../components/ActionBar/ActionBar'
import { Button } from '../../components/Button/Button'
import { GameResults } from '../../components/GameResults/GameResults'
import {
  currentLap,
  finishedLap,
  formatTime,
  isOver,
  scoreboard,
  type Match,
} from '../../games/who-am-i/whoAmI'
import styles from './WhoAmIPage.module.css'
import type { WhoAmI } from './useWhoAmI'

/** After a turn: the time, and the word the guesser finally gets to see. */
export function TurnResultScreen({ game, match }: { game: WhoAmI; match: Match }) {
  const { t } = useTranslation()
  const turn = match.turns.at(-1)
  if (!turn) return null
  const name = match.players[turn.player] ?? ''
  const time = formatTime(turn.ms)

  return (
    <section className={styles.screen}>
      <h1 className={styles.result}>
        {/* The time shows either way; a miss is greyed out, not a lone dash. */}
        <span className={turn.guessed ? styles.big : `${styles.big} ${styles.bigMissed}`}>
          {time}
        </span>
        <span className={styles.bigSub}>
          {turn.guessed
            ? t('whoAmI.result.guessedSub', { name, time })
            : t('whoAmI.result.missed', { name })}
        </span>
      </h1>
      <p className={styles.reveal}>
        <small>{t('whoAmI.result.wordWas')}</small>
        <strong>{turn.word}</strong>
      </p>
      <ActionBar>
        <Button onClick={game.next}>
          {finishedLap(match) ? t('whoAmI.result.toRound') : t('whoAmI.result.next')}
        </Button>
      </ActionBar>
    </section>
  )
}

/** The end of the game: whoever reached the target (or the most points if it ended early). */
export function WinnerScreen({ game, match }: { game: WhoAmI; match: Match }) {
  const { t } = useTranslation()
  const laps = currentLap(match) - (finishedLap(match) ? 1 : 0)
  const note = isOver(match)
    ? t('results.rounds', { count: laps })
    : `${t('results.rounds', { count: laps })} · ${t('results.endedEarly')}`

  return (
    <section className={styles.screen}>
      <GameResults
        players={scoreboard(match)}
        note={note}
        actions={
          <>
            <Button onClick={game.playAgain}>{t('ui.playAgain')}</Button>
            <Button variant="secondary" onClick={game.changeSettings}>
              {t('ui.changeSettings')}
            </Button>
          </>
        }
      />
    </section>
  )
}
