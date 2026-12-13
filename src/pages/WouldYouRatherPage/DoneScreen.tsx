import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import {
  matches,
  playerMatches,
  type Game,
  type Match,
} from '../../games/would-you-rather/wouldYouRather'
import { playerColor } from '../../players/players'
import styles from './WouldYouRatherPage.module.css'

interface DoneScreenProps {
  game: Game
  onAgain: () => void
  onMenu: () => void
}

/** Who answered alike: the closest and furthest pair, then each player's best and worst match. */
export function DoneScreen({ game, onAgain, onMenu }: DoneScreenProps) {
  const { t } = useTranslation()
  const pairs = matches(game)
  const people = playerMatches(game)
  const names = (players: readonly number[]) =>
    players.map((player) => game.players[player]).join(', ')
  const percent = (value: number) => t('wouldYouRather.done.percent', { percent: value })

  const pairCard = (label: string, pair: Match) => (
    <div className={styles.pairCard}>
      <span className={styles.pairLabel}>{label}</span>
      <b className={styles.pairNames}>
        {t('wouldYouRather.done.pair', {
          first: game.players[pair.a],
          second: game.players[pair.b],
        })}
      </b>
      <span className={styles.pairPercent}>{percent(pair.percent)}</span>
    </div>
  )

  const [closest] = pairs
  const furthest = pairs.at(-1)

  return (
    <ScreenLayout
      width="wide"
      footer={
        <div className={styles.actions}>
          <Button onClick={onAgain}>{t('wouldYouRather.done.again')}</Button>
          <Button variant="secondary" onClick={onMenu}>
            {t('wouldYouRather.done.menu')}
          </Button>
        </div>
      }
    >
      <h1 className={styles.doneTitle}>{t('wouldYouRather.done.title')}</h1>
      {!closest || !furthest ? (
        <p className={styles.lead}>{t('wouldYouRather.done.empty')}</p>
      ) : (
        <>
          <div className={styles.pairs}>
            {pairs.length === 1 ? (
              pairCard(t('wouldYouRather.done.together'), closest)
            ) : (
              <>
                {pairCard(t('wouldYouRather.done.mostAlike'), closest)}
                {pairCard(t('wouldYouRather.done.leastAlike'), furthest)}
              </>
            )}
          </div>
          {pairs.length > 1 && (
            <section className={styles.people} aria-labelledby="wyr-people">
              <h2 id="wyr-people" className={styles.peopleTitle}>
                {t('wouldYouRather.done.perPlayer')}
              </h2>
              <ul className={styles.list}>
                {people.map(({ player, closest: near, furthest: far }) => (
                  <li key={player}>
                    <b style={{ color: playerColor(player) }}>{game.players[player]}</b>
                    <span>
                      {t('wouldYouRather.done.closest', {
                        names: names(near.players),
                        percent: near.percent,
                      })}
                    </span>
                    <span>
                      {t('wouldYouRather.done.furthest', {
                        names: names(far.players),
                        percent: far.percent,
                      })}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </ScreenLayout>
  )
}
