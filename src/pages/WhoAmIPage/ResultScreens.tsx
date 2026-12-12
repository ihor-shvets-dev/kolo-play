import { useTranslation } from 'react-i18next'
import { Icon } from '../../components/Icon/Icon'
import { countGuessed, formatTime, type Answer } from '../../games/who-am-i/whoAmI'
import styles from './WhoAmIPage.module.css'
import type { WhoAmI } from './useWhoAmI'

export function FastResultScreen({ game, answers }: { game: WhoAmI; answers: Answer[] }) {
  const { t } = useTranslation()
  const { name } = game.settings

  return (
    <section className={styles.screen}>
      <h1 className={styles.result}>
        <span className={styles.big}>{countGuessed(answers)}</span>
        <span className={styles.bigSub}>
          {name ? t('whoAmI.result.fastSubNamed', { name }) : t('whoAmI.result.fastSub')}
        </span>
      </h1>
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
                  <span className={answer.guessed ? undefined : styles.missed}>{answer.word}</span>
                  <span className={answer.guessed ? styles.markOk : styles.markBad}>
                    <Icon name={answer.guessed ? 'check' : 'close'} size={16} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <ResultActions game={game} next={() => game.openSetup('fast')} label="nextRound" />
    </section>
  )
}

interface YesNoResultProps {
  game: WhoAmI
  word: string
  guessed: boolean
  ms: number
}

export function YesNoResultScreen({ game, word, guessed, ms }: YesNoResultProps) {
  const { t } = useTranslation()
  const { name } = game.settings
  const time = formatTime(ms)

  return (
    <section className={styles.screen}>
      <h1 className={styles.result}>
        <span className={styles.big}>{guessed ? time : '—'}</span>
        <span className={styles.bigSub}>
          {!guessed
            ? t('whoAmI.result.missed')
            : name
              ? t('whoAmI.result.yesNoSubNamed', { name, time })
              : t('whoAmI.result.yesNoSub', { time })}
        </span>
      </h1>
      <p className={styles.reveal}>
        <small>{t('whoAmI.result.wordWas')}</small>
        <strong>{word}</strong>
      </p>
      <ResultActions game={game} next={() => game.openSetup('yesNo')} label="nextWord" sun />
    </section>
  )
}

interface ResultActionsProps {
  game: WhoAmI
  next: () => void
  label: 'nextRound' | 'nextWord'
  sun?: boolean
}

function ResultActions({ game, next, label, sun = false }: ResultActionsProps) {
  const { t } = useTranslation()
  return (
    <>
      <button
        type="button"
        className={sun ? `${styles.primary} ${styles.primarySun}` : styles.primary}
        onClick={next}
      >
        {t(`whoAmI.result.${label}`)}
      </button>
      <button type="button" className={styles.ghost} onClick={game.home}>
        {t('whoAmI.result.menu')}
      </button>
    </>
  )
}
