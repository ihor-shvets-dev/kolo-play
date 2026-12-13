import { fireEvent, screen } from '@testing-library/react-native'
import { WORDS } from '@shared/games/crocodile/words'
import { renderGame } from '@/test/renderGame'
import { wait } from '@/test/wait'

async function startWith(names: string[], difficulty?: RegExp) {
  await fireEvent.press(screen.getByRole('button', { name: 'New game' }))
  for (const [index, name] of names.entries()) {
    await fireEvent.changeText(screen.getByLabelText(`Player ${index + 1} name`), name)
  }
  await fireEvent.press(screen.getByRole('button', { name: 'Next' }))
  if (difficulty) await fireEvent.press(screen.getByRole('button', { name: difficulty }))
  await fireEvent.press(screen.getByRole('button', { name: 'Start game' }))
}

function openWord(): string {
  const label: string = screen.getByRole('button', { name: /^Word: / }).props.accessibilityLabel
  return label.replace('Word: ', '')
}

describe('Crocodile on mobile', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    globalThis.localStorage.clear()
  })
  afterEach(() => jest.useRealTimers())

  it('plays a round with the shared rules, words and players', async () => {
    await renderGame('crocodile')
    await startWith(['Olena', 'Taras', 'Ira'])
    expect(screen.getByText('Acting: Olena')).toBeOnTheScreen()

    await fireEvent.press(screen.getByRole('button', { name: /Face-down card/ }))
    await wait(700)
    expect(WORDS.en.easy).toContain(openWord())

    await fireEvent.press(screen.getByRole('button', { name: 'Got it!' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Taras' }))
    await wait(700)
    expect(screen.getByText('Acting: Taras')).toBeOnTheScreen()

    await fireEvent.press(screen.getByRole('button', { name: 'End game' }))
    expect(screen.getByText('Winner')).toBeOnTheScreen()
    expect(screen.getByRole('header', { name: 'Taras' })).toBeOnTheScreen()
  })

  it('needs different player names', async () => {
    await renderGame('crocodile')
    await fireEvent.press(screen.getByRole('button', { name: 'New game' }))
    await fireEvent.changeText(screen.getByLabelText('Player 1 name'), 'Olena')
    await fireEvent.changeText(screen.getByLabelText('Player 2 name'), 'olena')
    await fireEvent.press(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Players need different names.')
  })

  it('draws from the difficulty picked in the settings', async () => {
    await renderGame('crocodile')
    await startWith(['Olena', 'Taras', 'Ira'], /^Hard/)

    await fireEvent.press(screen.getByRole('button', { name: /Face-down card/ }))
    await wait(700)
    expect(WORDS.en.hard).toContain(openWord())
  })
  it('plays in teams against the clock', async () => {
    await renderGame('crocodile')
    await fireEvent.press(screen.getByRole('button', { name: /^Teams/ }))
    await fireEvent.press(screen.getByRole('button', { name: 'New game' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('button', { name: /^Mix/ })).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Start the game' }))

    expect(screen.getByText('Acting now')).toBeOnTheScreen()
  })
})
