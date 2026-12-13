import { Redirect, useLocalSearchParams, useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { findGame } from '@shared/games/registry'
import { GameHeader } from '@/components/GameHeader/GameHeader'
import { GAME_SCREENS } from '@/games/screens'
import { GameThemeProvider } from '@/theme/GameThemeContext'

/** `/games/<id>`: the game's screen in its own colours, like the web's `GamePage`. */
export default function GameRoute() {
  const { t } = useTranslation()
  const router = useRouter()
  const { id } = useLocalSearchParams<{ id: string }>()
  const game = findGame(id)
  if (!game) return <Redirect href="/" />
  const GameScreen = GAME_SCREENS[game.id]
  if (!GameScreen) return <Redirect href="/" />

  return (
    <GameThemeProvider game={game.id}>
      <GameHeader
        title={t(`games.${game.id}.name`)}
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      />
      <GameScreen />
    </GameThemeProvider>
  )
}
