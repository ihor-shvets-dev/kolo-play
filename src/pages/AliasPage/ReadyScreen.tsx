import type { CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import type { Game } from '../../games/alias/alias'
import styles from './AliasPage.module.css'
import { unlockAudio } from './feedback'
import { Scoreboard } from './Scoreboard'
import { teamColor } from './teamColor'
import type { Alias } from './useAlias'

/** Between rounds: whose turn it is, the score so far, and a button to start. */
export function ReadyScreen({ game, alias }: { game: Game; alias: Alias }) {
  const { t } = useTranslation()
  const team = game.teams[game.turn]
  const { settings } = game

  return (
    <section className={styles.screen}>
      <div className={styles.scroll}>
        <p className={styles.muted}>{t('alias.ready.round', { round: game.round })}</p>
        <div>
          <p className={styles.label}>{t('alias.ready.explaining')}</p>
          <h1
            className={styles.teamName}
            style={{ '--team': teamColor(team?.color ?? 0) } as CSSProperties}
          >
            {team?.name}
          </h1>
          <p className={styles.muted}>
            {t('alias.ready.summary', {
              seconds: settings.duration,
              difficulty: t(
                `alias.settings.difficulties.${settings.difficulty}.name`,
              ).toLocaleLowerCase(),
              target: settings.target,
            })}
          </p>
          {game.tiedAt !== null && (
            <p className={styles.note}>{t('alias.ready.tie', { points: game.tiedAt })}</p>
          )}
        </div>
        <Scoreboard game={game} highlight={game.turn} tag={t('alias.ready.explainingTag')} />
      </div>
      <div className={styles.footer}>
        <button
          type="button"
          className={styles.primary}
          onClick={() => {
            // Browsers only let sound start from a tap, so wake it up here.
            if (settings.sound) unlockAudio()
            alias.startRound()
          }}
        >
          {t('alias.ready.start')}
        </button>
        <button type="button" className={styles.secondary} onClick={alias.endGame}>
          {t('alias.ready.end')}
        </button>
      </div>
    </section>
  )
}
