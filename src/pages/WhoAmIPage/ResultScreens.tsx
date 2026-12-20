import { useTranslation } from 'react-i18next'
import { ActionBar } from '../../components/ActionBar/ActionBar'
import { Button } from '../../components/Button/Button'
import { GameResults } from '../../components/GameResults/GameResults'
import { Icon } from '../../components/Icon/Icon'
import {
  countGuessed,
  currentLap,
  finishedLap,
  formatTime,
  isOver,
  lapWinner,
  scoreboard,
  type Answer,
  type Match,
} from '../../games/who-am-i/whoAmI'
import styles from './WhoAmIPage.module.css'
import type { WhoAmI } from './useWhoAmI'

/** The player who just guessed: the turn before the current one. */
function lastGuesser(match: Match): string {
  const count = match.players.length
  return match.players[(match.turns.length - 1 + count) % count] ?? ''
}

interface FastResultProps {
  game: WhoAmI
  match: Match
  answers: Answer[]
}

export function FastResultScreen({ game, match, answers }: FastResultProps) {
  const { t } = useTranslation()

  return (
    <section className={styles.screen}>
      <h1 className={styles.result}>
        <span className={styles.big}>{countGuessed(answers)}</span>
        <span className={styles.bigSub}>
          {t('whoAmI.result.fastSub', { name: lastGuesser(match) })}
        </span>
      </h1>
      <div className={styles.resultSide}>
        {answers.length > 0 && (
          <>
            <p className={styles.muted}>{t('whoAmI.result.fixHint')}</p>
            <ul className={styles.answers}>
              {answers.map((answer, index) => (
                <li key={index}>
                  <button
                    type="button"
                    className={styles.answer}
                    aria-pressed={answer.guessed}
                    onClick={() => game.fixAnswer(index)}
                  >
                    <span className={answer.guessed ? undefined : styles.missed}>
                      {answer.word}
                    </span>
                    <span className={answer.guessed ? styles.markOk : styles.markBad}>
                      <Icon name={answer.guessed ? 'check' : 'close'} size={16} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        <NextButton game={game} match={match} />
      </div>
    </section>
  )
}

interface YesNoResultProps {
  game: WhoAmI
  match: Match
  word: string
  guessed: boolean
  ms: number
}

export function YesNoResultScreen({ game, match, word, guessed, ms }: YesNoResultProps) {
  const { t } = useTranslation()
  const name = lastGuesser(match)
  const lap = finishedLap(match)
  const winner = lap && lapWinner(lap)

  return (
    <section className={styles.screen}>
      <h1 className={styles.result}>
        {/* The time shows either way; a miss is greyed out, not a lone dash. */}
        <span className={guessed ? styles.big : `${styles.big} ${styles.bigMissed}`}>
          {formatTime(ms)}
        </span>
        <span className={styles.bigSub}>
          {guessed
            ? t('whoAmI.result.yesNoSub', { name, time: formatTime(ms) })
            : t('whoAmI.result.missed', { name })}
        </span>
      </h1>
      <p className={styles.reveal}>
        <small>{t('whoAmI.result.wordWas')}</small>
        <strong>{word}</strong>
      </p>
      {lap && (
        <output className={styles.lapPoint}>
          {winner === null
            ? t('whoAmI.result.lapNoPoint')
            : t('whoAmI.result.lapPoint', { name: match.players[winner] })}
        </output>
      )}
      <NextButton game={game} match={match} sun />
    </section>
  )
}

function NextButton({ game, match, sun = false }: { game: WhoAmI; match: Match; sun?: boolean }) {
  const { t } = useTranslation()
  return (
    <ActionBar>
      <Button className={sun ? styles.primarySun : undefined} onClick={game.next}>
        {isOver(match) ? t('whoAmI.result.winner') : t('whoAmI.result.next')}
      </Button>
    </ActionBar>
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
            <Button onClick={game.playAgain}>{t('whoAmI.results.playAgain')}</Button>
            <button type="button" className={styles.ghost} onClick={game.closeGame}>
              {t('whoAmI.results.back')}
            </button>
          </>
        }
      />
    </section>
  )
}
