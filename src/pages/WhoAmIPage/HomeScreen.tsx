import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { GameArt } from '../../components/GameArt/GameArt'
import { GameIntro } from '../../components/GameIntro/GameIntro'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import type { WhoAmI } from './useWhoAmI'

/** The intro; "New game" opens the setup steps. */
export function HomeScreen({ game }: { game: WhoAmI }) {
  const { t } = useTranslation()

  return (
    <ScreenLayout
      footer={<Button onClick={() => game.openSetup('players')}>{t('ui.newGame')}</Button>}
    >
      <GameIntro
        art={<GameArt game="who-am-i" />}
        title={t('games.who-am-i.name')}
        tagline={t('whoAmI.tagline')}
      />
    </ScreenLayout>
  )
}
