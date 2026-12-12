import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { GameIntro } from '../../components/GameIntro/GameIntro'
import { HowToPlay } from '../../components/HowToPlay/HowToPlay'
import { formatTime, totals, type Mode, type Total } from '../../games/who-am-i/whoAmI'
import { standings } from '../../players/scoring'
import styles from './WhoAmIPage.module.css'
import type { WhoAmI } from './useWhoAmI'

const MODES: readonly Mode[] = ['fast', 'yesNo']
const RULES = ['who', 'modes', 'score'] as const

export function HomeScreen({ game }: { game: WhoAmI }) {
  const { t } = useTranslation()
  const board = totals(game.board)

  return (
    <section className={styles.screen}>
      <GameIntro title={t('games.who-am-i.name')} tagline={t('whoAmI.tagline')} />
      <HowToPlay steps={RULES.map((rule) => ({ text: t(`whoAmI.rules.${rule}`) }))} />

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
          <>
            <ul className={styles.rows}>
              {standings(board).map(({ player }) => {
                const total = board[player]
                return total && <TotalRow key={player} total={total} />
              })}
            </ul>
            <Button variant="secondary" onClick={game.showResults}>
              {t('whoAmI.board.winner')}
            </Button>
          </>
        )}
      </section>
    </section>
  )
}

function TotalRow({ total }: { total: Total }) {
  const { t } = useTranslation()
  return (
    <li className={styles.row}>
      <span>
        <span className={styles.who}>{total.name || t('whoAmI.board.player')}</span>
        <span className={styles.what}>{t('whoAmI.board.rounds', { count: total.rounds })}</span>
      </span>
      <span className={styles.score}>
        {t('whoAmI.board.points', { count: total.score })}
        {total.time > 0 && <small> · {formatTime(total.time)}</small>}
      </span>
    </li>
  )
}
