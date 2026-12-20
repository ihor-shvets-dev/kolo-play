import { useTranslation } from 'react-i18next'
import { ActionBar } from '../../components/ActionBar/ActionBar'
import { Button } from '../../components/Button/Button'
import { GameTopBar } from '../../components/GameTopBar/GameTopBar'
import { ScoreBoard } from '../../components/ScoreBoard/ScoreBoard'
import { currentGuesser, currentLap, scoreboard, type Match } from '../../games/who-am-i/whoAmI'
import styles from './WhoAmIPage.module.css'
import type { WhoAmI } from './useWhoAmI'

/** Between turns: the scores, whose turn it is, and the button that starts it. */
export function TurnScreen({ game, match }: { game: WhoAmI; match: Match }) {
  const { t } = useTranslation()
  const name = currentGuesser(match)

  return (
    <section className={styles.screen}>
      <GameTopBar
        titleAs="p"
        title={t('ui.round', { round: currentLap(match) })}
        subtitle={t('ui.playTo', { target: match.target })}
        endLabel={t('whoAmI.turn.end')}
        onEnd={game.endGame}
      />
      <ScoreBoard
        label={t('ui.scores')}
        players={scoreboard(match)}
        target={match.target}
        side
        className={styles.scores}
      />
      <div className={styles.turnMain}>
        <h1 className={styles.guesser}>{t('whoAmI.turn.guesser', { name })}</h1>
        <p className={styles.lead}>{t('whoAmI.turn.hint', { name })}</p>
        <ActionBar className={styles.turnActions}>
          <Button
            className={match.mode === 'fast' ? undefined : styles.primarySun}
            onClick={game.beginTurn}
          >
            {t('whoAmI.turn.start')}
          </Button>
        </ActionBar>
      </div>
    </section>
  )
}
