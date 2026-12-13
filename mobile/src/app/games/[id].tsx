import { Redirect, Stack, useLocalSearchParams } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { findGame } from '@shared/games/registry'
import { GAME_SCREENS } from '@/games/screens'
import { GameThemeProvider } from '@/theme/GameThemeContext'
import { gameTheme } from '@/theme/gameThemes'

/** `/games/<id>`: the game's screen in its own colours, like the web's `GamePage`. */
export default function GameRoute() {
  const { t } = useTranslation()
  const { id } = useLocalSearchParams<{ id: string }>()
  const game = findGame(id)
  if (!game) return <Redirect href="/" />
  const GameScreen = GAME_SCREENS[game.id]
  if (!GameScreen) return <Redirect href="/" />

  return (
    <GameThemeProvider game={game.id}>
      <Stack.Screen
        options={{
          title: t(`games.${game.id}.name`),
          headerTintColor: gameTheme(game.id).accent,
        }}
      />
      <GameScreen />
    </GameThemeProvider>
  )
}
