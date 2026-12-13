import { render } from '@testing-library/react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import type { GameId } from '@shared/games/registry'
import '@/i18n'
import { GAME_SCREENS } from '@/games/screens'
import { GameThemeProvider } from '@/theme/GameThemeContext'

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
}

/** Renders a game's screen the way its route does, on a phone-sized frame. */
export async function renderGame(id: GameId) {
  const Screen = GAME_SCREENS[id]
  if (!Screen) throw new Error(`No mobile screen for ${id}`)
  await render(
    <SafeAreaProvider initialMetrics={metrics}>
      <GameThemeProvider game={id}>
        <Screen />
      </GameThemeProvider>
    </SafeAreaProvider>,
  )
}
