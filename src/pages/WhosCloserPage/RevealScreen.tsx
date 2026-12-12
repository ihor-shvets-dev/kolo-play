import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { formatNumber } from '../../games/whos-closer/numberInput'
import { layoutRuler } from '../../games/whos-closer/ruler'
import {
  correctAnswer,
  distance,
  isOver,
  leaders,
  type Game,
} from '../../games/whos-closer/whosCloser'
import { PlayerAvatar } from './PlayerAvatar'
import { playerColor } from '../../players/players'
import { useShownQuestion } from './questionText'
import { Scoreboard } from './Scoreboard'
import type { WhosCloser } from './useWhosCloser'
import styles from './WhosCloserPage.module.css'

/** The real answer, everyone's guesses on a number line, points and the scoreboard. */
export function RevealScreen({
  game,
  actions,
  onAskEnd,
}: {
  game: Game
  actions: WhosCloser
  onAskEnd: () => void
}) {
  const { t } = useTranslation()
  const question = useShownQuestion(game.question)
  const correct = game.question ? correctAnswer(game.question) : 0
  const over = isOver(game)
  const format = (value: number) => formatNumber(value, question.locale)
  const winners = leaders(game)
    .map((index) => game.players[index]?.name)
    .join(', ')

  return (
    <section className={styles.screen}>
      <div className={styles.scroll}>
        <h1 className={styles.revealQuestion}>{question.text}</h1>
        <div className={styles.truth}>
          <p className={styles.muted}>{t('whosCloser.reveal.correct')}</p>
          <p className={styles.truthNumber}>{format(correct)}</p>
          {question.unit && <p className={styles.muted}>{question.unit}</p>}
        </div>
        {question.fact && <p className={styles.revealQuestion}>💡 {question.fact}</p>}

        {game.mode === 'moreLess' ? (
          <MoreLessResult game={game} correct={correct} format={format} />
        ) : (
          <ClosestResult game={game} correct={correct} format={format} />
        )}

        <h2 className={styles.sectionTitle}>{t('whosCloser.reveal.scoreboard')}</h2>
        <Scoreboard game={game} />
        {over && (
          <p className={styles.banner}>
            {t('whosCloser.reveal.reached', { names: winners, target: game.target })}
          </p>
        )}
      </div>

      <div className={styles.footerRow}>
        {over ? (
          <button type="button" className={styles.primary} onClick={actions.endGame}>
            {t('whosCloser.reveal.toWinner')}
          </button>
        ) : (
          <>
            <button type="button" className={styles.secondary} onClick={onAskEnd}>
              {t('whosCloser.reveal.finish')}
            </button>
            <button type="button" className={styles.primary} onClick={actions.nextRound}>
              {t('whosCloser.reveal.continue')}
            </button>
          </>
        )}
      </div>
    </section>
  )
}

interface ResultProps {
  game: Game
  correct: number
  format: (value: number) => string
}

function ClosestResult({ game, correct, format }: ResultProps) {
  const { t } = useTranslation()
  const answered = game.order.filter((player) => typeof game.answers[player] === 'number')
  const passed = game.order.filter((player) => game.answers[player] === null)
  const answerOf = (player: number) => game.answers[player] ?? 0
  const sorted = [...answered].sort(
    (a, b) => distance(answerOf(a), correct) - distance(answerOf(b), correct),
  )
  const label = (points: number) =>
    points === 2
      ? t('whosCloser.reveal.bullseye')
      : points === 1
        ? t('whosCloser.reveal.closest')
        : points === -1
          ? t('whosCloser.reveal.furthest')
          : ''

  return (
    <>
      {answered.length > 0 && (
        <Ruler
          game={game}
          correct={correct}
          marks={answered.map((player) => ({ id: player, value: answerOf(player) }))}
        />
      )}
      <h2 className={styles.sectionTitle}>{t('whosCloser.reveal.answers')}</h2>
      <ul className={styles.results}>
        {sorted.map((player) => {
          const points = game.points[player] ?? 0
          const note = label(points)
          return (
            <ResultRow
              key={player}
              game={game}
              player={player}
              detail={`${t('whosCloser.reveal.gap', { gap: format(distance(answerOf(player), correct)) })}${note ? ` · ${note}` : ''}`}
              answer={format(answerOf(player))}
              points={points}
            />
          )
        })}
        {passed.map((player) => (
          <ResultRow
            key={player}
            game={game}
            player={player}
            detail={t('whosCloser.reveal.passed')}
            points={0}
            faded
          />
        ))}
      </ul>
    </>
  )
}

function MoreLessResult({ game, correct, format }: ResultProps) {
  const { t } = useTranslation()
  const [numberTeam = 0, judgingTeam = 1] = game.order
  const claim = game.answers[numberTeam] ?? 0
  const judgedRight = (game.points[judgingTeam] ?? 0) > 0
  const exact = distance(claim, correct) === 0
  const teamName = (index: number) => game.players[index]?.name ?? ''

  const verdict = judgedRight
    ? t('whosCloser.reveal.verdictRight', { team: teamName(judgingTeam) })
    : exact
      ? t('whosCloser.reveal.verdictExact', { team: teamName(numberTeam) })
      : t('whosCloser.reveal.verdictWrong', { team: teamName(numberTeam) })

  return (
    <>
      <Ruler
        game={game}
        correct={correct}
        marks={[{ id: numberTeam, value: claim }]}
        padding={0.15}
      />
      <p className={judgedRight ? styles.verdict : `${styles.verdict} ${styles.verdictWrong}`}>
        {verdict}
      </p>
      <h2 className={styles.sectionTitle}>{t('whosCloser.reveal.round')}</h2>
      <ul className={styles.results}>
        <ResultRow
          game={game}
          player={numberTeam}
          detail={t('whosCloser.reveal.enteredNumber')}
          answer={format(claim)}
          points={game.points[numberTeam] ?? 0}
        />
        <ResultRow
          game={game}
          player={judgingTeam}
          detail={t('whosCloser.reveal.chose')}
          answer={
            game.direction === 'more'
              ? t('whosCloser.reveal.moreArrow')
              : t('whosCloser.reveal.lessArrow')
          }
          points={game.points[judgingTeam] ?? 0}
        />
      </ul>
    </>
  )
}

function ResultRow(props: {
  game: Game
  player: number
  detail: string
  answer?: string
  points: number
  faded?: boolean
}) {
  const name = props.game.players[props.player]?.name ?? ''
  const tone = props.points > 0 ? styles.plus : props.points < 0 ? styles.minus : ''
  return (
    <li className={props.faded ? `${styles.resultRow} ${styles.faded}` : styles.resultRow}>
      <PlayerAvatar name={name} index={props.player} size="sm" />
      <div className={styles.resultInfo}>
        <p className={styles.resultName}>{name}</p>
        <p className={styles.resultDetail}>{props.detail}</p>
      </div>
      {props.answer && <span className={styles.resultAnswer}>{props.answer}</span>}
      <span className={`${styles.points} ${tone}`}>
        {props.points > 0 ? `+${props.points}` : props.points < 0 ? `−${-props.points}` : '0'}
      </span>
    </li>
  )
}

/** Marks slide from the correct answer to each guess, so the gap is easy to see. */
function Ruler(props: {
  game: Game
  correct: number
  marks: { id: number; value: number }[]
  padding?: number
}) {
  const layout = layoutRuler(props.marks, props.correct, props.padding)
  const [spread, setSpread] = useState(false)

  useEffect(() => {
    const frame = requestAnimationFrame(() => setSpread(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <div className={styles.ruler} aria-hidden="true">
      <div className={styles.axis} />
      <div className={styles.goal} style={{ left: `${layout.goal}%` }} />
      {layout.marks.map((mark) => {
        const name = props.game.players[mark.id]?.name ?? ''
        return (
          <span
            key={mark.id}
            className={styles.mark}
            style={{
              left: `${spread ? mark.position : layout.goal}%`,
              top: `${40 - mark.level * 26}px`,
              background: playerColor(mark.id),
            }}
            title={name}
          >
            {(name.trim()[0] ?? '?').toLocaleUpperCase()}
          </span>
        )
      })}
    </div>
  )
}
