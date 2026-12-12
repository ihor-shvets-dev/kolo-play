import { fireEvent, render, screen } from '@testing-library/react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { WORDS } from '@shared/games/crocodile/words'
import '@/i18n'
import { CrocodileScreen } from './CrocodileScreen'

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
}

function renderScreen() {
  return render(
    <SafeAreaProvider initialMetrics={metrics}>
      <CrocodileScreen />
    </SafeAreaProvider>,
  )
}

describe('Crocodile on mobile', () => {
  beforeEach(() => globalThis.localStorage.clear())

  it('plays a round with the shared rules and word list', async () => {
    await renderScreen()

    await fireEvent.press(screen.getByRole('button', { name: /Face-down card/ }))
    const card = screen.getByRole('button', { name: /^Word: / })
    const word = card.props.accessibilityLabel.replace('Word: ', '')
    expect(WORDS.en.easy).toContain(word)

    await fireEvent.press(screen.getByRole('button', { name: 'Got it!' }))
    expect(screen.getByText('Guessed: 1')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: /Face-down card/ })).toBeOnTheScreen()
  })

  it('draws from the chosen difficulty', async () => {
    await renderScreen()

    await fireEvent.press(screen.getByRole('button', { name: 'Hard' }))
    await fireEvent.press(screen.getByRole('button', { name: /Face-down card/ }))
    const word = screen
      .getByRole('button', { name: /^Word: / })
      .props.accessibilityLabel.replace('Word: ', '')
    expect(WORDS.en.hard).toContain(word)
  })
})
