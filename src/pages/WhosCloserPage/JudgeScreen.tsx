import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { formatNumber } from '../../games/whos-closer/numberInput'
import type { Game } from '../../games/whos-closer/whosCloser'
import { PlayerAvatar } from './PlayerAvatar'
import { useShownQuestion } from './questionText'
import type { WhosCloser } from './useWhosCloser'
import styles from './WhosCloserPage.module.css'

/** More/less mode: the judging team decides whether the real answer is more or less. */
export function JudgeScreen({ game, actions }: { game: Game; actions: WhosCloser }) {
  const { t } = useTranslation()
  const question = useShownQuestion(game.question)
  const [numberTeam = 0, judgingTeam = 1] = game.order
  const claim = game.answers[numberTeam] ?? 0
  const { judge } = actions

  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      if (event.key === 'ArrowUp') judge('more')
      else if (event.key === 'ArrowDown') judge('less')
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [judge])

  return (
    <div className={styles.answer}>
      <div className={styles.answerTop}>
        <div className={styles.who}>
          <PlayerAvatar name={game.players[judgingTeam]?.name ?? ''} index={judgingTeam} />
          <p className={styles.whoName}>
            <span className={styles.muted}>{t('whosCloser.judge.judging')}</span>{' '}
            {game.players[judgingTeam]?.name}
          </p>
        </div>
        <div className={styles.questionHead}>
          <span className={styles.pill}>{question.category}</span>
        </div>
        <h1 className={styles.question}>{question.text}</h1>
        <div className={styles.claim}>
          <p className={styles.muted}>
            {t('whosCloser.judge.claim', { team: game.players[numberTeam]?.name })}
          </p>
          <p className={styles.claimNumber}>
            {formatNumber(claim, question.locale)}
            {question.unit && <span className={styles.unit}>{question.unit}</span>}
          </p>
        </div>
        <p className={styles.ask}>{t('whosCloser.judge.ask')}</p>
      </div>
      <div className={styles.choices}>
        <button
          type="button"
          className={`${styles.choice} ${styles.more}`}
          onClick={() => judge('more')}
        >
          ↑ {t('whosCloser.judge.more')}
        </button>
        <button
          type="button"
          className={`${styles.choice} ${styles.less}`}
          onClick={() => judge('less')}
        >
          ↓ {t('whosCloser.judge.less')}
        </button>
      </div>
    </div>
  )
}
