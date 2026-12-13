import { fireEvent, screen } from '@testing-library/react-native'
import { QUESTION_BANK } from '@shared/games/whos-closer/questions/bank'
import { enQuestions } from '@shared/games/whos-closer/questions/en'
import { renderGame } from '@/test/renderGame'

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }))
const lastButton = (name: string) =>
  screen.getAllByRole('button', { name }).at(-1) ?? screen.getByRole('button', { name })
const next = () => press(/^(New game|Next)$/)

async function typeNumber(digits: string, confirm: RegExp = /^Confirm/) {
  for (const digit of digits) await press(digit)
  await press(confirm)
}

async function nameTwoPlayers() {
  await fireEvent.changeText(screen.getByLabelText('Player 1 name'), 'Ann')
  await fireEvent.changeText(screen.getByLabelText('Player 2 name'), 'Bo')
}

describe("Who's Closer on mobile", () => {
  beforeEach(() => globalThis.localStorage.clear())

  it('plays a round of own questions to the winner screen', async () => {
    await renderGame('whos-closer')
    await next()
    await nameTwoPlayers()
    await next()
    await press(/Your own questions/)
    await next()
    await press('Start game')

    await typeNumber('42', /^Start round/)
    expect(screen.getByText(/Answering:/)).toBeOnTheScreen()
    await typeNumber('40')
    await typeNumber('50')

    expect(screen.getByText('42')).toBeOnTheScreen()
    expect(screen.getByText('+1')).toBeOnTheScreen()

    await fireEvent.press(lastButton('End game'))
    // The confirmation sheet's button comes last.
    await fireEvent.press(lastButton('End game'))
    expect(screen.getByText('Winner')).toBeOnTheScreen()
  })

  it('asks a bank question from the chosen category', async () => {
    await renderGame('whos-closer')
    await next()
    await next()
    await press('Clear all')
    await press(/Space and science/)
    await next()
    await press('Start game')

    const texts = QUESTION_BANK.filter((entry) => entry.category === 'space').map(
      (entry) => enQuestions[entry.id].text,
    )
    const question = screen.getByRole('header')
    expect(texts).toContain(question.props.children)
  })

  it('needs at least one category', async () => {
    await renderGame('whos-closer')
    await next()
    await next()
    await press('Clear all')
    await next()
    expect(screen.getByRole('alert')).toHaveTextContent('Pick at least one category.')
  })
})
