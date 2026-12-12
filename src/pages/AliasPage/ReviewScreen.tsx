import type { CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '../../components/Icon/Icon'
import { roundPoints, type Game, type Round } from '../../games/alias/alias'
import styles from './AliasPage.module.css'
import { formatScore } from './formatScore'
import { teamColor } from './teamColor'
import type { Alias } from './useAlias'

/** After the clock: fix any mis-swiped words and say who got the shared last word. */
export function ReviewScreen({ game, round, alias }: { game: Game; round: Round; alias: Alias }) {
  const { t } = useTranslation()
  const team = game.teams[game.turn]
  const points = roundPoints(round, game.settings.penalty)
  const tone = points > 0 ? styles.positive : points < 0 ? styles.negative : ''

  return (
    <section className={styles.screen}>
      <div className={styles.scroll}>
        <h1 className={styles.stepTitle}>{t('alias.review.title')}</h1>
        <p className={styles.label}>{t('alias.review.team', { team: team?.name })}</p>
        <p className={`${styles.points} ${tone}`}>{formatScore(points, true)}</p>
        <p className={styles.hint}>{t('alias.review.hint')}</p>

        {round.words.length === 0 ? (
          <p className={styles.muted}>{t('alias.review.noWords')}</p>
        ) : (
          <ul className={styles.reviewList}>
            {round.words.map((entry, index) => (
              <li key={`${index}-${entry.word}`}>
                <button
                  type="button"
                  className={`${styles.reviewRow} ${entry.guessed ? styles.reviewYes : styles.reviewNo}`}
                  aria-pressed={entry.guessed}
                  aria-label={t(
                    entry.guessed ? 'alias.review.wordGuessed' : 'alias.review.wordSkipped',
                    {
                      word: entry.word,
                    },
                  )}
                  onClick={() => alias.toggleWord(index)}
                >
                  <span className={styles.reviewWord}>{entry.word}</span>
                  <span className={styles.reviewMark} aria-hidden="true">
                    <Icon name={entry.guessed ? 'check' : 'close'} size={20} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {round.shared && (
          <div className={styles.lastWord}>
            <h2 className={styles.label} id="alias-last-word">
              {t('alias.review.lastWordTitle')}
            </h2>
            <p className={styles.lastWordText}>{round.shared.word}</p>
            <fieldset className={styles.chips} aria-labelledby="alias-last-word">
              {game.teams.map((option, index) => (
                <button
                  key={index}
                  type="button"
                  className={styles.chip}
                  style={{ '--team': teamColor(option.color) } as CSSProperties}
                  aria-pressed={round.shared?.team === index}
                  onClick={() => alias.setSharedTeam(index)}
                >
                  <span className={styles.dot} aria-hidden="true" />
                  {option.name}
                </button>
              ))}
              <button
                type="button"
                className={styles.chip}
                aria-pressed={round.shared.team === null}
                onClick={() => alias.setSharedTeam(null)}
              >
                {t('alias.review.nobody')}
              </button>
            </fieldset>
          </div>
        )}
      </div>
      <div className={styles.footer}>
        <button type="button" className={styles.primary} onClick={alias.applyRound}>
          {t('alias.review.apply')}
        </button>
      </div>
    </section>
  )
}
