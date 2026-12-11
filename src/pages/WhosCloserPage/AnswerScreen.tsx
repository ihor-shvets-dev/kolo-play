import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { formatInput, parseInput, pressKey, type PadKey } from '../../games/whos-closer/numberInput'
import { currentPlayer, type Game } from '../../games/whos-closer/whosCloser'
import { NumberPad } from './NumberPad'
import { PlayerAvatar } from './PlayerAvatar'
import { useShownQuestion } from './questionText'
import type { WhosCloser } from './useWhosCloser'
import styles from './WhosCloserPage.module.css'

/** One player's turn: the question, the typed number and the keypad. */
export function AnswerScreen({ game, actions }: { game: Game; actions: WhosCloser }) {
  const { t } = useTranslation()
  const question = useShownQuestion(game.question)
  const [input, setInput] = useState('')
  const player = currentPlayer(game) ?? 0
  const name = game.players[player]?.name ?? ''
  const isTeams = game.mode === 'moreLess'
  const value = parseInput(input)

  const onKey = useCallback((key: PadKey) => setInput((current) => pressKey(current, key)), [])
  const confirm = useCallback(() => {
    if (value === null) return
    setInput('')
    actions.submitAnswer(value)
  }, [value, actions])
  const pass = useCallback(() => {
    setInput('')
    actions.submitAnswer(null)
  }, [actions])

  const judgingTeam = game.players[game.order[1] ?? 1]?.name ?? ''

  return (
    <div className={styles.answer}>
      <div className={styles.answerTop}>
        <div className={styles.who} key={player}>
          <PlayerAvatar name={name} index={player} />
          <p className={styles.whoName}>
            <span className={styles.muted}>
              {isTeams ? t('whosCloser.answer.enteringNumber') : t('whosCloser.answer.answering')}
            </span>{' '}
            {name}
          </p>
        </div>
        <div className={styles.questionHead}>
          <span className={styles.pill}>{question.category}</span>
          {game.turn === 0 && game.question?.kind === 'bank' && (
            <button type="button" className={styles.chipButton} onClick={actions.swapQuestion}>
              ↻ {t('whosCloser.answer.swap')}
            </button>
          )}
        </div>
        <h1 className={question.oral ? `${styles.question} ${styles.muted}` : styles.question}>
          {question.text}
        </h1>
        {isTeams && (
          <p className={styles.hint}>
            {t('whosCloser.answer.moreLessHint', { team: judgingTeam })}
          </p>
        )}
        <output
          className={input ? styles.display : `${styles.display} ${styles.displayEmpty}`}
          aria-live="polite"
        >
          {input ? (
            <>
              {formatInput(input, question.locale)}
              {question.unit && <span className={styles.unit}>{question.unit}</span>}
            </>
          ) : question.unit ? (
            t('whosCloser.answer.promptWithUnit', { unit: question.unit })
          ) : (
            t('whosCloser.answer.prompt')
          )}
        </output>
      </div>
      <NumberPad
        onKey={onKey}
        onConfirm={confirm}
        confirmLabel={t('whosCloser.answer.confirm')}
        canConfirm={value !== null}
        onPass={isTeams ? undefined : pass}
      />
    </div>
  )
}

/** Own-questions mode: someone writes the question and its hidden answer. */
export function AuthorScreen({ game, actions }: { game: Game; actions: WhosCloser }) {
  const { t, i18n } = useTranslation()
  const [text, setText] = useState('')
  const [input, setInput] = useState('')
  const [visible, setVisible] = useState(false)
  const value = parseInput(input)

  const onKey = useCallback((key: PadKey) => setInput((current) => pressKey(current, key)), [])
  const confirm = useCallback(() => {
    if (value !== null) actions.setOwnQuestion(text, value)
  }, [value, text, actions])

  const masked = '✱'.repeat(Math.max(1, input.replace(/\D/g, '').length))

  return (
    <div className={styles.answer}>
      <div className={styles.answerTop}>
        <div className={styles.who}>
          <span
            className={`${styles.avatar} ${styles['avatar-md']} ${styles.ownAvatar}`}
            aria-hidden="true"
          >
            ✎
          </span>
          <p className={styles.whoName}>
            <span className={styles.muted}>{t('whosCloser.author.title')}</span>{' '}
            {t('whosCloser.author.round', { round: game.round })}
          </p>
        </div>
        <label className={styles.fieldLabel} htmlFor="own-question">
          {t('whosCloser.author.textLabel')}
          <span className={styles.muted}>{t('whosCloser.author.optional')}</span>
        </label>
        <textarea
          id="own-question"
          className={styles.textarea}
          rows={3}
          maxLength={220}
          placeholder={t('whosCloser.author.textPlaceholder')}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <div className={styles.fieldLabel}>
          <strong>{t('whosCloser.author.answerLabel')}</strong>
          <button
            type="button"
            className={styles.chipButton}
            aria-pressed={visible}
            onClick={() => setVisible(!visible)}
          >
            {visible ? t('whosCloser.author.hide') : t('whosCloser.author.show')}
          </button>
        </div>
        <output className={input ? styles.display : `${styles.display} ${styles.displayEmpty}`}>
          {!input
            ? t('whosCloser.author.enterNumber')
            : visible
              ? formatInput(input, i18n.language)
              : masked}
        </output>
        <p className={styles.hint}>{t('whosCloser.author.hiddenHint')}</p>
      </div>
      <NumberPad
        onKey={onKey}
        onConfirm={confirm}
        confirmLabel={t('whosCloser.author.done')}
        canConfirm={value !== null}
      />
    </div>
  )
}
