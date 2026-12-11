import { useTranslation } from 'react-i18next'
import { formatTime, type Mode, type Result } from '../../games/who-am-i/whoAmI'
import styles from './WhoAmIPage.module.css'
import type { WhoAmI } from './useWhoAmI'

const MODES: readonly Mode[] = ['fast', 'yesNo']

export function HomeScreen({ game }: { game: WhoAmI }) {
  const { t } = useTranslation()

  return (
    <section className={styles.screen}>
      <h1 className={styles.title}>{t('games.who-am-i.name')}</h1>
      <p className={styles.lead}>{t('whoAmI.tagline')}</p>

      <div className={styles.modes}>
        {MODES.map((mode) => (
          <button
            key={mode}
            type="button"
            className={`${styles.mode} ${mode === 'fast' ? styles.modeFast : styles.modeYesNo}`}
            onClick={() => game.openSetup(mode)}
          >
            <span className={styles.tag}>{t(`whoAmI.modes.${mode}.tag`)}</span>
            <span className={styles.modeTitle}>{t(`whoAmI.modes.${mode}.title`)}</span>
            <span className={styles.modeText}>{t(`whoAmI.modes.${mode}.description`)}</span>
          </button>
        ))}
      </div>

      <section className={styles.board} aria-labelledby="who-am-i-board">
        <div className={styles.boardHead}>
          <h2 id="who-am-i-board" className={styles.sectionTitle}>
            {t('whoAmI.board.title')}
          </h2>
          {game.board.length > 0 && (
            <button type="button" className={styles.link} onClick={game.clearBoard}>
              {t('whoAmI.board.clear')}
            </button>
          )}
        </div>
        {game.board.length === 0 ? (
          <p className={styles.muted}>{t('whoAmI.board.empty')}</p>
        ) : (
          <ul className={styles.rows}>
            {game.board.map((result, index) => <BoardRow key={index} result={result} />).reverse()}
          </ul>
        )}
      </section>
    </section>
  )
}

function BoardRow({ result }: { result: Result }) {
  const { t } = useTranslation()
  let what: string
  let score: string
  if (result.mode === 'fast') {
    what = t('whoAmI.board.fast', { seconds: result.duration })
    score = t('whoAmI.board.guessed', { count: result.guessed })
  } else {
    what = t('whoAmI.board.yesNo', { word: result.word })
    score = result.guessed ? formatTime(result.ms) : t('whoAmI.board.notGuessed')
  }
  return (
    <li className={styles.row}>
      <span>
        <span className={styles.who}>{result.name || t('whoAmI.board.player')}</span>
        <span className={styles.what}>{what}</span>
      </span>
      <span className={styles.score}>{score}</span>
    </li>
  )
}
