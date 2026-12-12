import { fireEvent, render, screen } from '@testing-library/react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { WORDS } from '@shared/games/crocodile/words'
import '@/i18n'
import { CrocodileScreen } from './CrocodileScreen'

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
}

async function renderScreen() {
  await render(
    <SafeAreaProvider initialMetrics={metrics}>
      <CrocodileScreen />
    </SafeAreaProvider>,
  )
}

async function startWith(names: string[]) {
  for (const [index, name] of names.entries()) {
    await fireEvent.changeText(screen.getByLabelText(`Player ${index + 1} name`), name)
  }
  await fireEvent.press(screen.getByRole('button', { name: 'Start game' }))
}

function openWord(): string {
  const label: string = screen.getByRole('button', { name: /^Word: / }).props.accessibilityLabel
  return label.replace('Word: ', '')
}

describe('Crocodile on mobile', () => {
  beforeEach(() => globalThis.localStorage.clear())

  it('plays a round with the shared rules, words and players', async () => {
    await renderScreen()
    await startWith(['Olena', 'Taras', 'Ira'])
    expect(screen.getByText('Acting: Olena')).toBeOnTheScreen()

    await fireEvent.press(screen.getByRole('button', { name: /Face-down card/ }))
    expect(WORDS.en.easy).toContain(openWord())

    await fireEvent.press(screen.getByRole('button', { name: 'Got it!' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Taras' }))
    expect(screen.getByText('Acting: Taras')).toBeOnTheScreen()

    await fireEvent.press(screen.getByRole('button', { name: 'End game' }))
    expect(screen.getByText('Winner')).toBeOnTheScreen()
    expect(screen.getByRole('header', { name: 'Taras' })).toBeOnTheScreen()
  })

  it('needs different player names', async () => {
    await renderScreen()
    await startWith(['Olena', 'olena', 'Ira'])
    expect(screen.getByRole('alert')).toHaveTextContent('Players need different names.')
  })

  it('draws from the chosen difficulty', async () => {
    await renderScreen()
    await startWith(['Olena', 'Taras', 'Ira'])

    await fireEvent.press(screen.getByRole('button', { name: 'Hard' }))
    await fireEvent.press(screen.getByRole('button', { name: /Face-down card/ }))
    expect(WORDS.en.hard).toContain(openWord())
  })
})
