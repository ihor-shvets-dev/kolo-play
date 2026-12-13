import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { GameIntro } from '../../components/GameIntro/GameIntro'
import { HowToPlay } from '../../components/HowToPlay/HowToPlay'
import { ModePicker } from '../../components/ModePicker/ModePicker'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { MODES, type Mode } from '../../games/who-am-i/whoAmI'
import type { WhoAmI } from './useWhoAmI'

const MODE_EMOJI: Readonly<Record<Mode, string>> = { fast: '⏱️', yesNo: '❓' }
const RULES = ['turns', 'modes', 'win'] as const

/** The intro, the two modes and the rules, then "New game" opens the setup steps. */
export function HomeScreen({ game }: { game: WhoAmI }) {
  const { t } = useTranslation()

  return (
    <ScreenLayout
      footer={
        <>
          {game.match && (
            <Button variant="secondary" onClick={game.resume}>
              {t('whoAmI.continue')}
            </Button>
          )}
          <Button onClick={() => game.openSetup('players')}>{t('ui.newGame')}</Button>
        </>
      }
      aside={<HowToPlay steps={RULES.map((rule) => ({ text: t(`whoAmI.rules.${rule}`) }))} />}
    >
      <GameIntro title={t('games.who-am-i.name')} tagline={t('whoAmI.tagline')} />
      <ModePicker
        label={t('whoAmI.modeLabel')}
        value={game.settings.mode}
        modes={MODES.map((mode) => ({
          value: mode,
          emoji: MODE_EMOJI[mode],
          title: t(`whoAmI.modes.${mode}.title`),
          description: t(`whoAmI.modes.${mode}.description`),
        }))}
        onChange={game.pickMode}
      />
    </ScreenLayout>
  )
}
