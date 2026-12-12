import { useEffect, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { leaders, type Game } from '../../games/alias/alias'
import styles from './AliasPage.module.css'
import { sounds } from './feedback'
import { Scoreboard } from './Scoreboard'
import { teamColor } from './teamColor'
import type { Alias } from './useAlias'

/** The winner (or a draw), the final table, and a rematch. */
export function EndScreen({ game, alias }: { game: Game; alias: Alias }) {
  const { t } = useTranslation()
  const winners = leaders(game)
  const nobodyScored = game.teams.every((team) => team.score <= 0)
  const isDraw = !nobodyScored && winners.length > 1
  const first = game.teams[winners[0] ?? 0]
  const topScore = first?.score ?? 0
  const sound = game.settings.sound

  useEffect(() => {
    if (sound && !nobodyScored) sounds.win()
  }, [sound, nobodyScored])

  let label: string = t('alias.end.winner')
  let title: string = first?.name ?? ''
  let summary: string = t('alias.end.summary', { points: topScore, rounds: game.round })
  let emoji = '🏆'
  if (nobodyScored) {
    label = t('alias.end.over')
    title = t('alias.end.noWinner')
    summary = t('alias.end.noPoints')
    emoji = '🤷'
  } else if (isDraw) {
    label = t('alias.end.draw')
    title = winners.map((index) => game.teams[index]?.name).join(t('alias.end.and'))
    summary = t('alias.end.drawSummary', { points: topScore })
    emoji = '🤝'
  }
  const color = nobodyScored || isDraw ? 'var(--color-text)' : teamColor(first?.color ?? 0)

  return (
    <section className={styles.screen}>
      <div className={`${styles.scroll} ${styles.win}`}>
        <p className={styles.trophy} aria-hidden="true">
          {emoji}
        </p>
        <p className={styles.label}>{label}</p>
        <h1
          className={`${styles.teamName} ${styles.winner} ${isDraw || nobodyScored ? styles.small : ''}`}
          style={{ '--team': color } as CSSProperties}
        >
          {title}
        </h1>
        <p className={styles.muted}>{summary}</p>
        <Scoreboard
          game={game}
          sorted
          highlight={isDraw || nobodyScored ? null : (winners[0] ?? null)}
          tag={t('alias.end.winnerTag')}
        />
      </div>
      <div className={styles.footer}>
        <button type="button" className={styles.primary} onClick={alias.playAgain}>
          {t('alias.end.playAgain')}
        </button>
        <button type="button" className={styles.secondary} onClick={alias.backToSetup}>
          {t('alias.end.changeSettings')}
        </button>
      </div>
    </section>
  )
}
