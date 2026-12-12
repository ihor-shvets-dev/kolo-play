import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import {
  currentGuesser,
  currentLap,
  guesserIndex,
  scoreboard,
  type Match,
} from '../../games/who-am-i/whoAmI'
import { playerColor } from '../../players/players'
import { winners } from '../../players/scoring'
import styles from './WhoAmIPage.module.css'
import type { WhoAmI } from './useWhoAmI'

/** Between turns: the scores, whose turn it is, and the button that starts it. */
export function TurnScreen({ game, match }: { game: WhoAmI; match: Match }) {
  const { t } = useTranslation()
  const name = currentGuesser(match)

  return (
    <section className={styles.screen}>
      <ScoreStrip match={match} />
      <p className={styles.lap}>
        {t('whoAmI.turn.lap', { lap: currentLap(match), target: match.target })}
      </p>
      <h1 className={styles.guesser}>{t('whoAmI.turn.guesser', { name })}</h1>
      <p className={styles.lead}>{t('whoAmI.turn.hint', { name })}</p>
      <Button
        className={match.mode === 'fast' ? undefined : styles.primarySun}
        onClick={game.beginTurn}
      >
        {t('whoAmI.turn.start')}
      </Button>
      <button type="button" className={styles.ghost} onClick={game.endGame}>
        {t('whoAmI.turn.end')}
      </button>
    </section>
  )
}

/** Everyone's score, with a bar towards the target and the next guesser marked. */
export function ScoreStrip({ match }: { match: Match }) {
  const { t } = useTranslation()
  const players = scoreboard(match)
  const top = winners(players)
  const up = guesserIndex(match)

  return (
    <ol
      className={styles.scores}
      aria-label={t('whoAmI.turn.scores')}
      style={{
        gridTemplateColumns: `repeat(${players.length <= 4 ? players.length : Math.ceil(players.length / 2)}, minmax(0, 1fr))`,
      }}
    >
      {players.map((player, index) => (
        <li
          key={index}
          aria-current={index === up ? 'step' : undefined}
          className={[
            styles.chip,
            top.includes(index) ? styles.leader : '',
            index === up ? styles.up : '',
          ].join(' ')}
        >
          <span className={styles.chipName}>{player.name}</span>
          <span className={styles.chipScore}>{player.score}</span>
          <span
            className={styles.chipBar}
            aria-hidden="true"
            style={{
              width: `${Math.min(100, (player.score / match.target) * 100)}%`,
              background: playerColor(index),
            }}
          />
        </li>
      ))}
    </ol>
  )
}
