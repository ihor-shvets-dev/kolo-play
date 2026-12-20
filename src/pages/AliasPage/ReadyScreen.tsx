import type { CSSProperties } from 'react'
import { Button } from '../../components/Button/Button'
import { useTranslation } from 'react-i18next'
import { explainer, type Game } from '../../games/alias/alias'
import styles from './AliasPage.module.css'
import { Scoreboard } from './Scoreboard'
import { teamColor } from './teamColor'
import type { Alias } from './useAlias'

/** Between rounds: whose turn it is, the score so far, and a button to start. */
export function ReadyScreen({ game, alias }: { game: Game; alias: Alias }) {
  const { t } = useTranslation()
  const team = game.teams[game.turn]
  const player = explainer(game)
  const { settings } = game

  return (
    <section className={styles.screen}>
      <div className={styles.scroll}>
        <p className={styles.muted}>{t('alias.ready.round', { round: game.round })}</p>
        <div>
          <p className={styles.label}>{t(alias.config.text.turn)}</p>
          <h1
            className={styles.teamName}
            style={{ '--team': teamColor(team?.color ?? 0) } as CSSProperties}
          >
            {team?.name}
          </h1>
          {player && alias.config.text.explainer && (
            <p className={styles.explainer}>{t(alias.config.text.explainer, { name: player })}</p>
          )}
          <p className={styles.muted}>
            {t('alias.ready.summary', {
              seconds: settings.duration,
              difficulty: t(
                `${alias.config.text.difficulties}.${settings.difficulty}.name`,
              ).toLocaleLowerCase(),
              target: settings.target,
            })}
          </p>
          {game.tiedAt !== null && (
            <p className={styles.note}>{t('alias.ready.tie', { points: game.tiedAt })}</p>
          )}
        </div>
        <Scoreboard game={game} highlight={game.turn} tag={t(alias.config.text.turnTag)} />
      </div>
      <div className={styles.footer}>
        <Button onClick={alias.startRound}>{t('alias.ready.start')}</Button>
        <Button variant="secondary" onClick={alias.endGame}>
          {t('alias.ready.end')}
        </Button>
      </div>
    </section>
  )
}
