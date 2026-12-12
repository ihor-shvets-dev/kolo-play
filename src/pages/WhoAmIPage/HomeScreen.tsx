import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { GameIntro } from '../../components/GameIntro/GameIntro'
import { HowToPlay } from '../../components/HowToPlay/HowToPlay'
import type { Mode } from '../../games/who-am-i/whoAmI'
import styles from './WhoAmIPage.module.css'
import type { WhoAmI } from './useWhoAmI'

const MODES: readonly Mode[] = ['fast', 'yesNo']
const RULES = ['turns', 'modes', 'win'] as const

/** The rules and the two modes. Each mode opens its own setup steps. */
export function HomeScreen({ game }: { game: WhoAmI }) {
  const { t } = useTranslation()

  return (
    <section className={styles.screen}>
      <GameIntro title={t('games.who-am-i.name')} tagline={t('whoAmI.tagline')} />
      <HowToPlay steps={RULES.map((rule) => ({ text: t(`whoAmI.rules.${rule}`) }))} />

      {game.match && (
        <Button variant="secondary" onClick={game.resume}>
          {t('whoAmI.continue')}
        </Button>
      )}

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
    </section>
  )
}
